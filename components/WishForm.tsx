"use client";
import { useActionState, useState } from "react";
import { saveWish } from "@/app/actions";

export function WishForm() {
  const [state, action, pending] = useActionState(saveWish, {error:""});
  const [from,setFrom] = useState("");
  const [to,setTo] = useState("");
  const [message,setMessage] = useState("");
  const [contact,setContact] = useState("");
  const [goals,setGoals] = useState([{id:0,value:""}]);
  const [nextId,setNextId] = useState(1);
  return <form id="wish-form" action={action}>
    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:"absolute",left:"-9999px",width:"1px",height:"1px",opacity:0}} />
    <div className="form-names">
      <div className="field"><label htmlFor="wish-from">From</label><input id="wish-from" name="from" placeholder="Nama pengirim" autoComplete="name" value={from} onChange={event=>setFrom(event.target.value)} maxLength={80} required /></div>
      <div className="field"><label htmlFor="wish-to">To</label><input id="wish-to" name="to" placeholder="Nama penerima" value={to} onChange={event=>setTo(event.target.value)} maxLength={80} required /></div>
    </div>
    <div className="field">
      <div className="message-label"><label htmlFor="wish-message">Message</label><span id="message-length">{message.length.toLocaleString("id-ID")} / 2.500</span></div>
      <textarea id="wish-message" name="message" rows={9} maxLength={2500} value={message} onChange={event=>setMessage(event.target.value)} placeholder="Ceritakan perjalananmu, doa, atau pesan untuk orang tersayang…" required />
    </div>
    <fieldset className="goals-field field"><legend>Daftar harapan (opsional)</legend><p className="hint">Tambahkan hal-hal yang ingin kamu wujudkan satu per satu.</p>
      <div id="goal-fields">{goals.map((goal,index)=><div className="goal-row" key={goal.id}>
        <input name="goal" aria-label={"Harapan "+(index+1)} value={goal.value} maxLength={300} onChange={event=>setGoals(current=>current.map(item=>item.id===goal.id?{...item,value:event.target.value}:item))} placeholder="Contoh: lebih banyak waktu bersama keluarga" />
        <button className="subtle-button remove-goal" type="button" aria-label={"Hapus harapan "+(index+1)} onClick={()=>setGoals(current=>current.filter(item=>item.id!==goal.id))}>×</button>
      </div>)}</div>
      <button id="add-goal" className="subtle-button" type="button" disabled={goals.length>=20} onClick={()=>{setGoals(current=>[...current,{id:nextId,value:""}]);setNextId(nextId+1);}}>+ Tambah harapan</button>
    </fieldset>
    <div className="field">
      <label htmlFor="wish-contact">Email atau WhatsApp (opsional)</label>
      <input
        id="wish-contact"
        name="contact"
        type="text"
        value={contact}
        onChange={event => setContact(event.target.value)}
        maxLength={120}
        placeholder="contoh@email.com atau 0812-xxxx-xxxx"
      />
      <p className="hint" style={{ margin: 0, lineHeight: 1.55 }}>
        Biar suatu hari nanti, di tengah lelahnya perjuangan dan panjangnya perjalananmu, kami bisa pelan-pelan mengingatkan kembali doa dan harapan indah yang pernah kamu titipkan di sini. Tenang, kontakmu dijaga pribadi dan tidak ditampilkan ke publik.
      </p>
    </div>
    <button type="submit" disabled={pending}><span aria-hidden="true">✧</span>{pending?"Menyimpan ucapan…":"Simpan ucapan"}</button>
    {state.error && <p id="wish-status" role="alert">{state.error}</p>}
  </form>;
}
