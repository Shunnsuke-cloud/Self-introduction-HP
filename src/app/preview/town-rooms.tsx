"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Images, Monitor, PictureInPicture, Power, Ticket, Trophy } from "lucide-react";
import { about, activities, favorites } from "@/lib/content";
import { award, career, github, portrait, projects, type PlaceId } from "./preview-data";
import { baseballStory, exhibitPhotos as photos, vehicles, vehicleLicense, type ExhibitPhoto } from "./town-content";

export function ExhibitImage({ photo, tall = false, caption = true }: { photo: ExhibitPhoto; tall?: boolean; caption?: boolean }) {
  return <figure className="pv-exhibit-photo" data-tall={tall}>
    <div><Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="(max-width: 680px) 90vw, 470px" /></div>
    {caption && <figcaption>{photo.caption}</figcaption>}
  </figure>;
}

function ExhibitLink({ href, children, onLeave }: { href: string; children: React.ReactNode; onLeave?: () => void }) {
  const internal = href.startsWith("#");
  return <a className="pv-exhibit-link" href={href} onClick={onLeave} target={internal ? undefined : "_blank"} rel={internal ? undefined : "noopener noreferrer"}>
    {children}<ArrowUpRight size={16} aria-hidden="true" />
  </a>;
}

function HomeRoom() {
  const [item, setItem] = useState<"portrait" | "pc" | "books" | "album">("portrait");
  const items = [{ id: "portrait", name: "写真立て", icon: PictureInPicture }, { id: "pc", name: "デスクのPC", icon: Monitor },
    { id: "books", name: "本棚", icon: BookOpen }, { id: "album", name: "アルバム", icon: Images }] as const;
  return <div className="pv-home-room">
    <div className="pv-home-furniture" aria-label="自宅の家具">
      {items.map(({ id, name, icon: Icon }) => <button key={id} type="button" aria-controls="pv-home-exhibit" aria-pressed={id === item} onClick={() => setItem(id)}>
        <Icon size={29} strokeWidth={1.4} aria-hidden="true" />{name}
      </button>)}
    </div>
    <div id="pv-home-exhibit" className="pv-home-exhibit">
      {item === "portrait" && <><ExhibitImage photo={portrait} tall /><div><h4>自宅の写真立て</h4><p>{about[0]}</p><p>{about[1]}</p></div></>}
      {item === "pc" && <><ExhibitImage photo={photos.programming} tall /><div><h4>普段の開発</h4>{favorites[2].paragraphs.map((line) => <p key={line}>{line}</p>)}</div></>}
      {item === "books" && <div><h4>ものづくりで大切にしていること</h4><p>{about[3]}</p><p>{about[5]}</p></div>}
      {item === "album" && <><ExhibitImage photo={photos.album} /><div><h4>韓国の文化</h4>{favorites[3].paragraphs.map((line) => <p key={line}>{line}</p>)}</div></>}
    </div>
  </div>;
}

function StadiumRoom({ onLeave }: { onLeave: () => void }) {
  const [ticket, setTicket] = useState(false);
  const [seat, setSeat] = useState(0);
  const [uniform, setUniform] = useState(false);
  const [jersey, setJersey] = useState(1);
  return <>
    <div className="pv-stadium-lights" aria-hidden="true"><span /><span /></div>
    <div className="pv-stands">
      <section aria-label="観客席の展示">
        <h4>観客席で見る風景</h4>
        <div className="pv-exhibit-actions">
          {photos.seating.map((photo, index) => <button key={photo.src} type="button" aria-pressed={seat === index} onClick={() => setSeat(index)}>{photo.caption}</button>)}
        </div>
        <ExhibitImage photo={photos.seating[seat]} />
      </section>
      <aside className="pv-stadium-side">
        <button type="button" className="pv-ticket" aria-expanded={ticket} aria-controls="pv-ticket-story" onClick={() => setTicket(!ticket)}>
          <Ticket size={24} aria-hidden="true" /><span>観戦チケット<strong>ホークスを応援する日</strong></span>
        </button>
        <div id="pv-ticket-story" hidden={!ticket}><h4>野球観戦が好きな理由</h4>
          <p>{favorites[1].paragraphs[0]}</p>
          {baseballStory.cheering.map((line) => <p key={line}>{line}</p>)}
        </div>
        <button type="button" className="pv-uniform-switch" aria-expanded={uniform} aria-controls="pv-uniform-case" onClick={() => setUniform(!uniform)}>ユニフォーム展示</button>
        <div id="pv-uniform-case" hidden={!uniform}>
          {uniform && <><ExhibitImage photo={photos.uniforms[jersey]} tall />
            {jersey === 1 && <div className="pv-jersey-story"><h4>好きな選手 · {baseballStory.player}</h4><p>{baseballStory.fielding}</p></div>}
            <button type="button" className="pv-exhibit-link" onClick={() => setJersey((jersey + 1) % photos.uniforms.length)}>次の展示を見る</button></>}
        </div>
        <ExhibitLink href="#preview-profile" onLeave={onLeave}>スコアボードを見る</ExhibitLink>
      </aside>
    </div>
  </>;
}

function ShrineRoom({ festival }: { festival: boolean }) {
  const [lit, setLit] = useState(false);
  const [display, setDisplay] = useState<"festival" | "float" | "procession">("festival");
  return <div className="pv-shrine-room" data-lit={lit}>
    <div className="pv-shrine-story">
      <button type="button" className="pv-lantern" aria-pressed={lit} onClick={() => setLit(!lit)}>
        <span aria-hidden="true">山笠</span>{lit ? "提灯を消す" : "提灯を灯す"}
      </button>
      <div><h4>博多祇園山笠</h4>{favorites[0].paragraphs.map((line) => <p key={line}>{line}</p>)}
        {festival && <p className="pv-festival-note">7月の山笠まつり。町の通りにも提灯と山笠が出ています。</p>}
      </div>
    </div>
    <div className="pv-shrine-display">
      <div className="pv-shrine-label">山笠の展示</div>
      <ExhibitImage photo={photos[display]} tall={display !== "festival"} />
      <div className="pv-exhibit-actions">
        {([["festival", "参加の記録"], ["float", "飾り山笠"], ["procession", "町の風景"]] as const).map(([id, label]) =>
          <button key={id} type="button" aria-pressed={display === id} onClick={() => setDisplay(id)}>{label}</button>)}
      </div>
    </div>
  </div>;
}

function GarageBay({ vehicle }: { vehicle: (typeof vehicles)[number] }) {
  const [open, setOpen] = useState(false);
  const displayId = `pv-garage-${vehicle.number}`;
  return <section className="pv-garage-bay" data-open={open} aria-label={vehicle.fullName}>
    <div className="pv-garage-label"><span>GARAGE {vehicle.number}</span><h4>{vehicle.fullName}</h4></div>
    <div className="pv-garage-bay-view">
      <span id={displayId} className="pv-vehicle-image" aria-hidden={!open}>
        <Image src={vehicle.image.src} alt={vehicle.image.alt} fill sizes="(max-width: 640px) 90vw, 430px" />
      </span>
      <button type="button" className="pv-garage-door" aria-expanded={open} aria-controls={displayId}
        aria-label={`${vehicle.fullName}のシャッターを${open ? "閉じる" : "開く"}`} onClick={() => setOpen(!open)}>
        <span className="pv-shutter" aria-hidden="true"><span>開ける ↑</span></span>
        <span className="pv-shutter-foot" aria-hidden="true">{open ? "閉じる ↓" : "シャッターを開く ↑"}</span>
      </button>
    </div>
    {open && <div className="pv-vehicle-caption"><p>{vehicle.detail}</p>
      <small>撮影 {vehicle.credit} · <a href={vehicle.source} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href={vehicleLicense.url} target="_blank" rel="noopener noreferrer">{vehicleLicense.name}</a><br />{vehicle.changes}</small>
    </div>}
  </section>;
}

function GarageRoom() {
  return <><p className="pv-room-intro">好きな車とバイク。シャッターを開けて車両を見られます。</p>
    <div className="pv-garage-bays">{vehicles.map((vehicle) => <GarageBay key={vehicle.number} vehicle={vehicle} />)}</div>
  </>;
}

function LabRoom({ onLeave }: { onLeave: () => void }) {
  const [power, setPower] = useState(false);
  const [project, setProject] = useState(0);
  const [screen, setScreen] = useState<"workspace" | "intelliflow">("workspace");
  const current = projects[project];
  return <div className="pv-lab-room">
    <div className="pv-lab-monitor">
      <div id="pv-lab-screen" className="pv-lab-screen" data-powered={power}>
        {power ? <><h4>{current.name}</h4>
          {current.id === "intelliflow" ? <ExhibitImage photo={photos[screen]} /> : <p>{current.summary}</p>}
        </> : <p>モニター消灯中</p>}
      </div>
      <button type="button" className="pv-device-power" aria-pressed={power} aria-controls="pv-lab-screen" onClick={() => setPower(!power)}>
        <Power size={19} aria-hidden="true" /> 開発PCの電源
      </button>
    </div>
    <div className="pv-lab-sheet">
      <h4>プロジェクト切替</h4>
      <div className="pv-exhibit-actions">{projects.map(({ id, name }, index) => <button key={id} type="button" aria-pressed={project === index} onClick={() => {
        setProject(index);
        setPower(true);
      }}>{name}</button>)}</div>
      {power && current.id === "intelliflow" && <div className="pv-exhibit-actions">
        <button type="button" aria-pressed={screen === "workspace"} onClick={() => setScreen("workspace")}>ワークスペース</button>
        <button type="button" aria-pressed={screen === "intelliflow"} onClick={() => setScreen("intelliflow")}>トップページ</button>
      </div>}
      {power ? <section aria-label={`${current.name}の詳細`}>
        <p>{current.approach}</p><p className="pv-project-stack">{current.stack}</p>
        <ExhibitLink href={`${github}/${current.repository}`}>GitHub</ExhibitLink>
        {current.demo && <ExhibitLink href={current.demo}>公開サイト</ExhibitLink>}
      </section> : <p>{activities[0].paragraphs[1]}</p>}
      <ExhibitLink href={power ? `#preview-project-${current.id}` : "#preview-work"} onLeave={onLeave}>開発実績</ExhibitLink>
    </div>
  </div>;
}

function SchoolRoom() {
  const [open, setOpen] = useState(false);
  return <div className="pv-school-room">
    <section><h4>教室とサークル</h4><p>{about[0]}</p><p>スーパークリエーター科 ホワイトハッカー専攻。卒業予定は2028年3月です。</p>
      <p>専攻の学習テーマには、ネットワーク、クラウド、セキュリティなどがあります。</p>
      <p>{activities[1].paragraphs[0]}</p>
      {photos.venture && <ExhibitImage photo={photos.venture} />}
      {activities[1].href && <ExhibitLink href={activities[1].href}>Tech. C. Venture</ExhibitLink>}
    </section>
    <section className="pv-trophy-case">
      <button type="button" aria-expanded={open} aria-controls="pv-school-awards" onClick={() => setOpen(!open)}>
        <Trophy size={38} strokeWidth={1.25} aria-hidden="true" /><span>トロフィーケース</span>
      </button>
      <div id="pv-school-awards" hidden={!open}>
        {open && <><h4>{award}</h4><p>{activities[3].paragraphs[1]}</p></>}
      </div>
    </section>
  </div>;
}

function ArcadeRoom() {
  const [power, setPower] = useState(false);
  const [game, setGame] = useState<"Overwatch" | "Path of Exile 2">("Overwatch");
  return <div className="pv-arcade-room">
    <div className="pv-cabinet">
      <div className="pv-cabinet-marquee">{game}</div>
      <div id="pv-cabinet-screen" className="pv-cabinet-screen" data-powered={power}>
        {power ? <div className="pv-cabinet-title"><strong>{game}</strong><p>よく遊ぶゲーム</p></div> : <p>電源オフ</p>}
      </div>
      <button type="button" className="pv-device-power" aria-pressed={power} aria-controls="pv-cabinet-screen" onClick={() => setPower(!power)}>
        <Power size={19} aria-hidden="true" /> ゲーム筐体の電源
      </button>
      <div className="pv-exhibit-actions">{(["Overwatch", "Path of Exile 2"] as const).map((name) =>
        <button key={name} type="button" aria-pressed={name === game} onClick={() => setGame(name)}>{name}</button>)}</div>
    </div>
    <section className="pv-esports"><h4>好きなゲーム</h4>
      <ul><li>Overwatch</li><li>Path of Exile 2</li></ul>
    </section>
  </div>;
}

function SiteRoom({ onLeave }: { onLeave: () => void }) {
  const [board, setBoard] = useState<"notice" | "plan">("notice");
  return <div className="pv-site-room">
    <div className="pv-construction-switch">
      <button type="button" aria-pressed={board === "notice"} onClick={() => setBoard("notice")}>工事看板</button>
      <button type="button" aria-pressed={board === "plan"} onClick={() => setBoard("plan")}>キャリアの設計図</button>
    </div>
    {board === "notice" ? <div className="pv-work-notice"><h4>現在取り組んでいること</h4><p>{about[0]}</p><p>2028年3月 卒業予定</p></div> :
      <div className="pv-blueprint"><h4>これからの目標</h4>
        <ol><li>Webエンジニアとして技術と開発経験を積む</li><li>PM・ITコンサルタントにも挑戦する</li></ol>
        <p>{about[5]}</p><ExhibitLink href="#preview-future" onLeave={onLeave}>将来の目標</ExhibitLink>
      </div>}
    {board === "notice" && <p className="pv-room-intro">{career}。</p>}
  </div>;
}

export function TownRoom({ id, festival, onLeave }: { id: PlaceId; festival: boolean; onLeave: () => void }) {
  switch (id) {
    case "home": return <HomeRoom />;
    case "stadium": return <StadiumRoom onLeave={onLeave} />;
    case "shrine": return <ShrineRoom festival={festival} />;
    case "garage": return <GarageRoom />;
    case "lab": return <LabRoom onLeave={onLeave} />;
    case "school": return <SchoolRoom />;
    case "arcade": return <ArcadeRoom />;
    case "site": return <SiteRoom onLeave={onLeave} />;
  }
}
