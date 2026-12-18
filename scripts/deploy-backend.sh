#!/usr/bin/env bash
# 由 Actions 通过 SSH 在腾讯云执行。唯一参数为此次发布的 Git 提交。
set -euo pipefail
commit=${1:?缺少发布版本}
cd "$HOME/rock-zero-to-tech"
git fetch origin main
if [[ "$(git rev-parse FETCH_HEAD)" != "$commit" ]]; then
  echo 'main 已有更新，停止发布旧版本。' >&2
  exit 1
fi
test "$(git branch --show-current)" = main
git diff --quiet HEAD --
old_head=$(git rev-parse HEAD)
git merge --ff-only "$commit"
test "$(git rev-parse HEAD)" = "$commit"

# HEAD 可能包含上次失败的发布。用服务器本地的 Git 引用记录通过检查的版本。
marker=refs/deploy/healthy-backend
previous=$(git rev-parse -q --verify "$marker" || true)
if [[ -n "$previous" ]] && ! git diff --quiet "$previous" "$old_head" -- backend/; then
  # 回滚到旧版发布脚本后，服务可能与上次写入的标记不一致。
  previous=""
fi
if [[ -z "$previous" ]] || ! git diff --quiet "$previous" "$commit" -- backend/; then
  # 从这里开始，失败重跑或紧急回退都必须重新安装和启动，不可沿用旧标记。
  git update-ref -d "$marker"
  if [[ -z "$previous" ]] || ! git diff --quiet "$previous" "$commit" -- backend/requirements.txt; then
    backend/.venv/bin/pip install -r backend/requirements.txt
  fi
  sudo -n /usr/bin/systemctl restart zero-backend
else
  echo '后端文件未变化，跳过依赖安装和服务重启。'
fi

curl -fsS --max-time 5 --retry 10 --retry-connrefused --retry-delay 1 \
  http://127.0.0.1:8000/api/health | grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"'
git update-ref "$marker" "$commit"
