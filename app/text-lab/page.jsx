import Link from "next/link";
import TextLabView from "../../components/TextLabView.jsx";
import site from "../../content/site.json";
import "../../css/lab.css";

export const metadata = {
  title: site.lab.title,
  description: site.lab.description,
  alternates: { canonical: site.lab.href },
};

export default function TextLabPage() {
  return (
    <>
      <header className="lab-intro">
        <Link className="back-link" href="/projects">← 全部项目</Link>
        <h1 className="page-title">{site.lab.title}</h1>
        <p>{site.lab.description}</p>
      </header>
      <TextLabView />
    </>
  );
}
