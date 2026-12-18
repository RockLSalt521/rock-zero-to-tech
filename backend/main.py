# backend/main.py
import os
import uuid
from datetime import UTC, datetime

from dotenv import load_dotenv
from fastapi import FastAPI, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pypinyin import Style, lazy_pinyin
from snownlp import SnowNLP
from storage import get_history, init_db, save_record

load_dotenv()  # ← 读同目录下的 .env

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS").split(",")

init_db()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
    allow_credentials=True,
)


def get_session_id(request: Request, response: Response) -> str:
    sid = request.cookies.get("session_id")  # 先看有没有纸条
    if not sid:  # 第一次来，没有——发一张
        sid = uuid.uuid4().hex  # 一串随机、不重复的 id
        response.set_cookie(
            "session_id",
            sid,
            httponly=True,
            samesite="lax",
            secure=True,
            max_age=60 * 60 * 24 * 30,  # 记 30 天
        )
    return sid


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000, pattern=r"\S")


def score_label(score):
    if score >= 0.6:
        return "偏积极"
    elif score <= 0.4:
        return "偏消极"
    else:
        return "中性"


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
def analyze(req: AnalyzeRequest, request: Request, response: Response):
    sid = get_session_id(request, response)
    text = req.text
    score = round(SnowNLP(text).sentiments, 2)
    result = {
        "text": text,
        "score": score,
        "label": score_label(score),
        "pinyin": " ".join(lazy_pinyin(text, style=Style.TONE)),
        "created_at": datetime.now(UTC).isoformat(timespec="seconds"),
    }
    save_record(sid, result)  # 存的时候盖上这个会话的记号
    return result  # ← 返回体一个字没变，session_id 只走 cookie


@app.get("/api/history")
def history(
    request: Request, response: Response, limit: int = Query(default=10, ge=1, le=50)
):
    sid = get_session_id(request, response)
    return get_history(sid, limit)  # 只回这个会话自己的
