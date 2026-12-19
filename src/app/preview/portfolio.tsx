import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Flag, MapPin } from "lucide-react";
import { about, connect, email, profile, socialLinks } from "@/lib/content";
import { award, career, github, portrait, projects, stadiumView } from "./preview-data";
import { Scoreboard, ScrollGauge, TownLoader } from "./preview-controls";
import "./preview.css";
import "./town-rooms.css";

const profileRows = [
  ["出身", "福岡"],
  ...profile.filter(([key]) => ["学校", "学科", "専攻", "卒業予定"].includes(key)),
  ["得意分野", "Webアプリケーション開発"],
  ["実績", award],
  ["将来", career],
];

function ProjectEntry({ project }: { project: (typeof projects)[number] }) {
  const { id, name, repository, summary, approach, stack, demo } = project;
  return <article className="pv-project" id={`preview-project-${id}`}>
    <h3>{name}</h3>
    <div className="pv-project-description"><p>{summary}</p><p>{approach}</p><p className="pv-project-stack">{stack}</p></div>
    <div className="pv-project-links">
      <a className="pv-text-action" href={`${github}/${repository}`} target="_blank" rel="noopener noreferrer" aria-label={`${name}のGitHub`}>GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
      {demo && <a className="pv-text-action" href={demo} target="_blank" rel="noopener noreferrer" aria-label={`${name}の公開サイト`}>公開サイト <ArrowUpRight size={14} aria-hidden="true" /></a>}
    </div>
  </article>;
}

export default function Portfolio({ preview = false }: { preview?: boolean }) {
  return (
    <div className="pv-site" id="preview-home">
      <div id="home" className="pv-legacy-anchor" aria-hidden="true" />
      <a href="#main" className="skip-link">本文へ移動</a>
      <header className="pv-header pv-wrap">
        <a href="#preview-home" className="pv-masthead"><span aria-hidden="true"><Flag size={17} /></span> URABE<span className="pv-masthead-divider">/</span>FUKUOKA</a>
        <nav aria-label="メインナビゲーション">
          <a href="#preview-profile">プロフィール</a><a href="#preview-town">街を探索</a><a href="#preview-work">開発実績</a><a href="#preview-contact">連絡先</a>
        </nav>
        {preview && <Link href="/" prefetch={false} className="pv-original">トップページ <ArrowUpRight size={14} aria-hidden="true" /></Link>}
      </header>
      <ScrollGauge />
      <main id="main" tabIndex={-1}>
        <div className="pv-wrap">
          <div className="pv-opening"><span><i aria-hidden="true" /> {preview ? "個人サイト・プレビュー" : "2028年3月 卒業予定"}</span><span><MapPin size={13} aria-hidden="true" /> 福岡、日本</span></div>
          <section aria-labelledby="pv-hero-title" className="pv-hero">
            <div className="pv-hero-copy">
              <p className="pv-eyebrow">Shunsuke Urabe</p>
              <h1 id="pv-hero-title">占部 駿祐</h1>
              <p className="pv-hero-intro">福岡でWebアプリをつくる学生です。ホークス観戦、<span>車とバイク</span>、博多祇園山笠、ゲーム。好きなものを一つの街にしました。</p>
              <div className="pv-hero-actions">
                <a className="pv-primary" href="#preview-town">街を歩いてみる <ArrowDownRight size={19} aria-hidden="true" /></a>
                <a className="pv-text-action" href="#preview-work">開発実績 <ArrowDownRight size={15} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="pv-hero-visual">
              <figure className="pv-hero-photo">
                <div><Image src={portrait.src} alt={portrait.alt} fill preload sizes="(max-width: 680px) 82vw, 35vw" /></div>
              </figure>
              <figure className="pv-hero-inset">
                <div><Image src={stadiumView.src} alt={stadiumView.alt} fill sizes="(max-width: 680px) 42vw, 210px" /></div>
                <figcaption>{stadiumView.caption}</figcaption>
              </figure>
            </div>
          </section>
        </div>
        <section id="preview-profile" data-preview-section className="pv-wrap pv-section" aria-labelledby="pv-profile-title">
          <div id="about" className="pv-legacy-anchor" aria-hidden="true" />
          <div className="pv-section-heading"><h2 id="pv-profile-title">プロフィール</h2></div>
          <Scoreboard>
            <div className="pv-board-header">
              <span>URABE FIELD <small>選手紹介</small></span>
              <div className="pv-bso" aria-label="ボール2、ストライク1、アウト1">
                <span aria-hidden="true">B <i /><i /><i /></span><span aria-hidden="true">S <i /><i /></span><span aria-hidden="true">O <i /><i /></span>
              </div>
            </div>
            <div className="pv-board-body">
              <figure className="pv-board-portrait">
                <div><Image src={portrait.src} alt={portrait.alt} fill sizes="(max-width: 620px) 32vw, 240px" /></div>
                <figcaption>福岡 / Webアプリケーション開発</figcaption>
              </figure>
              <div className="pv-board-details">
                <div className="pv-board-name"><strong>占部 駿祐</strong><span>Shunsuke Urabe</span></div>
                <dl>{profileRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              </div>
            </div>
            <div className="pv-innings" aria-label="イニング風の経歴表示">
              <div><span>INNING</span><strong>経歴</strong></div>
              <div aria-current="date"><span>2026 · 現在</span><strong>在学 / JPHACKS スポンサー賞</strong></div>
              <div><span>2028 · 予定</span><strong>3月 卒業</strong></div>
              <div><span>NEXT</span><strong>Webエンジニアへ</strong></div>
            </div>
          </Scoreboard>
        </section>
        <section id="preview-town" data-preview-section className="pv-town-section pv-section" aria-labelledby="pv-town-title">
          <div id="favorites" className="pv-legacy-anchor" aria-hidden="true" />
          <div className="pv-wrap">
            <div className="pv-section-heading pv-town-heading">
              <div><p className="pv-eyebrow"><MapPin size={14} aria-hidden="true" /> ドット絵の街</p><h2 id="pv-town-title">URABE TOWN</h2></div>
              <p>球場から研究所まで、福岡をモチーフにした街。<br />8つの施設を訪ねて、探索スタンプを集めよう。</p>
            </div>
            <TownLoader />
          </div>
        </section>
        <section id="preview-work" data-preview-section className="pv-wrap pv-section" aria-labelledby="pv-work-title">
          <div id="activities" className="pv-legacy-anchor" aria-hidden="true" />
          <div className="pv-section-heading"><h2 id="pv-work-title">開発実績</h2>
            <a className="pv-text-action" href={github}>GitHub <ArrowUpRight size={17} aria-hidden="true" /></a></div>
          <div className="pv-work-layout">
            <figure className="pv-work-image">
              <div><Image src="/images/activities/intelliflow-workspace.png" alt="IntelliFlow のワークスペース画面" fill sizes="(max-width: 680px) 94vw, 57vw" /></div>
              <figcaption>IntelliFlow の開発画面</figcaption>
            </figure>
            <ProjectEntry project={projects[0]} />
          </div>
          <div className="pv-projects-list">
            {projects.slice(1).map((project) => <ProjectEntry key={project.id} project={project} />)}
          </div>
        </section>
        <section id="preview-future" data-preview-section className="pv-future" aria-labelledby="pv-future-title">
          <div className="pv-wrap pv-future-inner">
            <h2 id="pv-future-title">将来の目標</h2>
            <div><h3>{career}。</h3><p>{about[5]}</p><a href="#preview-town">URABE TOWN に戻る <ArrowRight size={17} aria-hidden="true" /></a></div>
          </div>
        </section>
        <section id="preview-contact" data-preview-section className="pv-wrap pv-section pv-contact" aria-labelledby="pv-contact-title">
          <div id="connect" className="pv-legacy-anchor" aria-hidden="true" />
          <div><h2 id="pv-contact-title">連絡先</h2><p>{connect[2]}</p></div>
          <div><p className="pv-contact-email">{email}</p>
            <ul>{socialLinks.map(({ label, href }) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={15} aria-hidden="true" /></a></li>)}</ul>
          </div>
        </section>
      </main>
      <footer className="pv-footer pv-wrap" id="preview-footer">
        <strong>占部 駿祐</strong><small>© 2026 Shunsuke Urabe</small><a href="#preview-home">先頭へ <ArrowUpRight size={14} aria-hidden="true" /></a>
      </footer>
    </div>
  );
}
