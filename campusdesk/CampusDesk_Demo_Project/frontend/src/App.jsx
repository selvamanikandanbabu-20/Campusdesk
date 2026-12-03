import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowUpRight, Bell, CheckCircle2, ChevronDown, ClipboardList, Clock3, LayoutDashboard, Menu, Plus, Search, ShieldCheck, Trash2, X, RefreshCw, GraduationCap, MapPin, UserRound, CalendarDays } from "lucide-react";
import { api } from "./api";

const initialForm = { studentName: "", registerNumber: "", department: "CSE", category: "Classroom", title: "", description: "", location: "", priority: "Medium" };

function statusClass(status) {
  return status === "Resolved" ? "resolved" : status === "In Progress" ? "progress" : "pending";
}
function dateLabel(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function App() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const [list, summary] = await Promise.all([api.list({ search, status, category }), api.stats()]);
      setComplaints(list.complaints);
      setStats(summary);
      setError("");
    } catch (e) { setError(`${e.message}. Check that the backend terminal is running.`); }
  }
  useEffect(() => { load(); }, [search, status, category]);

  const recent = useMemo(() => [...complaints].slice(0, 4), [complaints]);

  async function saveComplaint(e) {
    e.preventDefault(); setBusy(true);
    try {
      await api.create(form);
      setForm(initialForm); setModal(false); setMessage("Complaint submitted to the demo system."); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function changeStatus(item, nextStatus) {
    try { await api.update(item.id, nextStatus); setMessage(`${item.id} updated to ${nextStatus}.`); setDetail(null); await load(); }
    catch (e) { setError(e.message); }
  }
  async function deleteComplaint(item) {
    if (!window.confirm(`Delete ${item.id}?`)) return;
    try { await api.remove(item.id); setMessage("Complaint deleted."); setDetail(null); await load(); }
    catch (e) { setError(e.message); }
  }
  async function resetDemo() {
    if (!window.confirm("Restore the original demo complaints? Your demo changes will be overwritten.")) return;
    try { await api.reset(); setMessage("Original demo records restored."); await load(); }
    catch (e) { setError(e.message); }
  }

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><GraduationCap size={23}/></div><span>Campus<span>Desk</span></span></div>
      <div className="side-caption">WORKSPACE</div>
      <div className="nav active"><LayoutDashboard size={18}/> Dashboard</div>
      <div className="nav"><ClipboardList size={18}/> Complaints <span className="nav-count">{stats.total}</span></div>
      <div className="side-bottom">
        <div className="secure-card"><ShieldCheck size={18}/><div><b>Demo environment</b><small>Sample records only</small></div></div>
        <div className="profile"><div className="profile-avatar">A</div><div><b>Administrator</b><small>Super Admin</small></div><ChevronDown size={15}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="mobile-brand"><GraduationCap/> CampusDesk</div>
        <div className="crumb">Workspace <span>/</span> Dashboard</div>
        <div className="top-actions"><span className="demo-pill"><span/> Demo mode</span><button className="round-btn" title="Notifications"><Bell size={17}/></button><div className="profile-avatar">A</div></div>
      </header>

      <div className="content">
        <div className="heading-row"><div><div className="eyebrow">OVERVIEW</div><h1>Complaint dashboard</h1><p className="sub">Monitor, manage, and resolve campus concerns in one place.</p></div><button className="primary-btn" onClick={() => { setError(""); setModal(true); }}><Plus size={17}/> New complaint</button></div>

        {error && <div className="alert error"><AlertCircle size={17}/>{error}<button onClick={() => setError("")}><X size={16}/></button></div>}
        {message && <div className="alert success"><CheckCircle2 size={17}/>{message}<button onClick={() => setMessage("")}><X size={16}/></button></div>}

        <section className="stats">
          <article className="stat"><div className="stat-top"><span>Total complaints</span><div className="stat-icon blue"><ClipboardList/></div></div><strong>{stats.total}</strong><small>All submitted records</small></article>
          <article className="stat"><div className="stat-top"><span>Pending</span><div className="stat-icon amber"><Clock3/></div></div><strong>{stats.pending}</strong><small>Awaiting attention</small></article>
          <article className="stat"><div className="stat-top"><span>In progress</span><div className="stat-icon purple"><RefreshCw/></div></div><strong>{stats.inProgress}</strong><small>Currently being handled</small></article>
          <article className="stat"><div className="stat-top"><span>Resolved</span><div className="stat-icon green"><CheckCircle2/></div></div><strong>{stats.resolved}</strong><small>Successfully closed</small></article>
        </section>

        <section className="panel">
          <div className="panel-head"><div><h2>All complaints</h2><p>Review and update student-submitted complaints.</p></div><button className="text-btn" onClick={resetDemo}>Reset demo data</button></div>
          <div className="filters"><div className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaint, student or ID..."/></div><select value={status} onChange={e => setStatus(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Resolved</option></select><select value={category} onChange={e => setCategory(e.target.value)}><option>All</option>{["Classroom","Hostel","Transport","Infrastructure","Cleanliness","Other"].map(x=><option key={x}>{x}</option>)}</select><button className="refresh" onClick={load}><RefreshCw size={16}/></button></div>
          <div className="table-wrap"><table><thead><tr><th>COMPLAINT</th><th>STUDENT</th><th>CATEGORY</th><th>DATE</th><th>PRIORITY</th><th>STATUS</th><th></th></tr></thead><tbody>
            {complaints.length === 0 ? <tr><td colSpan="7" className="empty">No complaints match your filters.</td></tr> : complaints.map(item=><tr key={item.id} onClick={()=>setDetail(item)} className="click-row">
              <td><b>{item.title}</b><small className="id">{item.id}</small></td><td><div className="student-cell"><span className="mini-avatar">{item.studentName.charAt(0)}</span><div><b>{item.studentName}</b><small>{item.department} · {item.registerNumber}</small></div></div></td><td><span className="category">{item.category}</span></td><td>{dateLabel(item.createdAt)}</td><td><span className={`priority ${item.priority.toLowerCase()}`}>{item.priority}</span></td><td><span className={`status ${statusClass(item.status)}`}><i/>{item.status}</span></td><td><button className="more" onClick={e=>{e.stopPropagation();setDetail(item)}}><ArrowUpRight size={16}/></button></td>
            </tr>)}
          </tbody></table></div>
          <div className="panel-foot">Showing <b>{complaints.length}</b> complaint records <span>Demo data is stored locally in a JSON file.</span></div>
        </section>

        <section className="bottom-grid">
          <div className="panel recent-panel"><div className="panel-head"><div><h2>Recent activity</h2><p>Latest complaints in the system.</p></div></div>{recent.map(x=><div className="activity" key={x.id}><div className={`activity-dot ${statusClass(x.status)}`}/><div><b>{x.title}</b><small>{x.studentName} · {x.id}</small></div><span className={`status ${statusClass(x.status)}`}>{x.status}</span></div>)}</div>
          <div className="help-panel"><div className="help-icon"><ShieldCheck/></div><h3>Keep campus connected</h3><p>Track concerns clearly and make it easier for administrators to follow up with students.</p><div className="help-foot"><span>CampusDesk demo</span><span>v1.0</span></div></div>
        </section>
        <footer>CampusDesk · College Complaint Management System <span>Demonstration project · Not connected to a live college database</span></footer>
      </div>
    </main>

    {modal && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><section className="dialog"><div className="dialog-head"><div><h2>New complaint</h2><p>Add a sample complaint record to the demo system.</p></div><button className="round-btn" onClick={()=>setModal(false)}><X size={18}/></button></div>
      <form onSubmit={saveComplaint}><div className="form-grid">
        <label>Student name<input required value={form.studentName} onChange={e=>setForm({...form,studentName:e.target.value})} placeholder="Enter student name"/></label>
        <label>Register number<input required value={form.registerNumber} onChange={e=>setForm({...form,registerNumber:e.target.value})} placeholder="Register number"/></label>
        <label>Department<select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>{["CSE","IT","ECE","EEE","MECH","CIVIL","AIDS","AIML"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Classroom","Hostel","Transport","Infrastructure","Cleanliness","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="wide">Complaint title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Short title"/></label>
        <label className="wide">Description<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Explain the issue"/></label>
        <label>Location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Block / room"/></label>
        <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{["Low","Medium","High"].map(x=><option key={x}>{x}</option>)}</select></label>
      </div><div className="dialog-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" disabled={busy}>{busy?"Saving...":"Submit complaint"}</button></div></form>
    </section></div>}

    {detail && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setDetail(null)}}><section className="dialog detail-dialog"><div className="dialog-head"><div><div className="eyebrow">{detail.id}</div><h2>{detail.title}</h2><p>{detail.category} complaint</p></div><button className="round-btn" onClick={()=>setDetail(null)}><X size={18}/></button></div>
      <div className="detail-info"><div><UserRound/><span><small>Submitted by</small><b>{detail.studentName}</b></span></div><div><GraduationCap/><span><small>Register / department</small><b>{detail.registerNumber} · {detail.department}</b></span></div><div><MapPin/><span><small>Location</small><b>{detail.location}</b></span></div><div><CalendarDays/><span><small>Submitted on</small><b>{dateLabel(detail.createdAt)}</b></span></div></div>
      <div className="description"><small>DESCRIPTION</small><p>{detail.description}</p></div>
      <label>Update complaint status<select value={detail.status} onChange={e=>changeStatus(detail,e.target.value)}><option>Pending</option><option>In Progress</option><option>Resolved</option></select></label>
      <div className="dialog-actions"><button className="delete-btn" onClick={()=>deleteComplaint(detail)}><Trash2 size={16}/> Delete complaint</button><button className="secondary-btn" onClick={()=>setDetail(null)}>Close</button></div>
    </section></div>}
  </div>;
}
