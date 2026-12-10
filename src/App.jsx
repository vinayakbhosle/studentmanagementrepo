import { useEffect, useState } from "react";
import { api } from "./api";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  Wallet,
  BrainCircuit,
  Plus,
  Search,
  Trash2,
  Pencil,
  Send,
  Bot,
  LoaderCircle,
  Menu,
  X,
  Building2,
} from "lucide-react";
import "./styles.css";
const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
const today = () => new Date().toISOString().slice(0, 10);
export default function App() {
  const [page, S] = useState("Overview"),
    [dash, D] = useState(null),
    [students, ST] = useState([]),
    [deps, DE] = useState([]),
    [fees, F] = useState([]),
    [feeStudents, FS] = useState([]),
    [search, Q] = useState(""),
    [modal, M] = useState(null),
    [payment, PM] = useState(false),
    [error, E] = useState(""),
    [loading, L] = useState(true),
    [chat, C] = useState([
      {
        role: "assistant",
        text: "Hello! Ask me about students, departments or fee payments. Try: How many students are registered?",
      },
    ]),
    [question, A] = useState(""),
    [busy, B] = useState(false);
  async function refresh() {
    L(true);
    E("");
    try {
      const [d, s, dep, f] = await Promise.all([
        api.dashboard(),
        api.students(),
        api.departments(),
        api.fees(),
      ]);
      D(d.data);
      ST(s.data);
      DE(dep.data);
      F(f.data);
      FS(f.students);
    } catch (e) {
      E(e.message);
    } finally {
      L(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function save(b) {
    if (modal.id) await api.updateStudent(modal.id, b);
    else await api.createStudent(b);
    M(null);
    await refresh();
  }
  async function del(s) {
    if (confirm("Delete " + s.full_name + "?")) {
      try {
        await api.deleteStudent(s.id);
        await refresh();
      } catch (e) {
        E(e.message);
      }
    }
  }
  async function pay(b) {
    await api.addPayment(b);
    PM(false);
    await refresh();
  }
  async function ask(e) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    const q = question.trim();
    C((x) => [...x, { role: "user", text: q }]);
    A("");
    B(true);
    try {
      const r = await api.askAI(q);
      C((x) => [...x, { role: "assistant", text: r.answer }]);
    } catch (e) {
      C((x) => [...x, { role: "assistant", text: "Error: " + e.message }]);
    } finally {
      B(false);
    }
  }
  const nav = [
    ["Overview", LayoutDashboard],
    ["Students", GraduationCap],
    ["Fees & payments", Wallet],
    ["AI Assistant", BrainCircuit],
  ];
  return (
    <div className="shell">
      <aside className="side">
        <div className="logo">
          <GraduationCap /> <b>CampusFlow</b>
        </div>
        <small>MAIN MENU</small>
        {nav.map(([n, I]) => (
          <button
            className={page === n ? "selected" : ""}
            onClick={() => S(n)}
            key={n}
          >
            <I size={18} />
            {n}
          </button>
        ))}
        <div className="side-bottom">
          <b>Admin User</b>
          <small>Administrator</small>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            onClick={() =>
              document.querySelector(".side").classList.toggle("show")
            }
          >
            <Menu />
          </button>
          <span>
            Workspace　/　<b>{page}</b>
          </span>
          <span className="admin">AD</span>
        </header>
        <section className="content">
          {error && (
            <div className="error">
              {error} <button onClick={refresh}>Retry</button>
            </div>
          )}
          {loading ? (
            <p>Loading...</p>
          ) : (
            <>
              {page === "Overview" && (
                <>
                  <Heading
                    title="Good morning, Admin 👋"
                    sub="Here's what's happening across your college."
                  />
                  <div className="stats">
                    {[
                      ["Total students", dash.total_students, Users],
                      ["Departments", dash.total_departments, Building2],
                      ["Fees collected", money(dash.paid_fee), Wallet],
                      ["Pending fees", money(dash.pending_fee), Wallet],
                    ].map(([t, v, I]) => (
                      <article key={t}>
                        <I />
                        <small>{t}</small>
                        <strong>{v}</strong>
                      </article>
                    ))}
                  </div>
                  <article>
                    <h3>Recently added students</h3>
                    <StudentTable rows={dash.recent_students} compact />
                  </article>
                  <article className="callout">
                    <BrainCircuit />
                    <div>
                      <h3>Your college data, in conversation.</h3>
                      <p>
                        Ask questions in plain English and get answers from your
                        database.
                      </p>
                      <button onClick={() => S("AI Assistant")}>
                        Open AI Assistant
                      </button>
                    </div>
                  </article>
                </>
              )}
              {page === "Students" && (
                <>
                  <Heading
                    title="Students"
                    sub="Manage student profiles and enrollment."
                    action={
                      <button onClick={() => M({})}>
                        <Plus size={16} /> Add student
                      </button>
                    }
                  />
                  <article>
                    <div className="toolbar">
                      <h3>All students ({students.length})</h3>
                      <label className="search">
                        <Search size={16} />
                        <input
                          placeholder="Search students..."
                          value={search}
                          onChange={(e) => Q(e.target.value)}
                        />
                      </label>
                    </div>
                    <StudentTable
                      rows={students.filter((s) =>
                        [s.full_name, s.email, s.course, s.department]
                          .join(" ")
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      )}
                      actions={{ edit: M, del }}
                    />
                  </article>
                </>
              )}
              {page === "Fees & payments" && (
                <>
                  <Heading
                    title="Fees & payments"
                    sub="Track student payments and balances."
                    action={
                      <button onClick={() => PM(true)}>
                        <Plus size={16} /> Record payment
                      </button>
                    }
                  />
                  <div className="stats three">
                    {[
                      ["Total fees", money(dash.total_fee)],
                      ["Collected", money(dash.paid_fee)],
                      ["Pending", money(dash.pending_fee)],
                    ].map(([a, b]) => (
                      <article key={a}>
                        <small>{a}</small>
                        <strong>{b}</strong>
                      </article>
                    ))}
                  </div>
                  <article>
                    <h3>Payment history</h3>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>STUDENT</th>
                            <th>DATE</th>
                            <th>METHOD</th>
                            <th>REFERENCE</th>
                            <th>AMOUNT</th>
                          </tr>
                        </thead>
                        <tbody>
                          {fees.map((f) => (
                            <tr key={f.id}>
                              <td>{f.full_name}</td>
                              <td>{f.payment_date}</td>
                              <td>{f.payment_method}</td>
                              <td>{f.reference_no || "—"}</td>
                              <td>{money(f.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </article>
                </>
              )}
              {page === "AI Assistant" && (
                <>
                  <Heading
                    title="AI Assistant"
                    sub="Ask questions about your college data in plain English."
                  />
                  <div className="chat-layout">
                    <article className="chat">
                      <div className="chat-title">
                        <Bot /> CampusFlow AI{" "}
                        <small>Read-only database access</small>
                      </div>
                      <div className="messages">
                        {chat.map((m, i) => (
                          <div className={"bubble " + m.role} key={i}>
                            {m.text}
                          </div>
                        ))}
                        {busy && (
                          <div className="bubble assistant">
                            <LoaderCircle className="spin" /> Thinking...
                          </div>
                        )}
                      </div>
                      <form onSubmit={ask}>
                        <input
                          value={question}
                          onChange={(e) => A(e.target.value)}
                          placeholder="Ask anything about your college..."
                          disabled={busy}
                        />
                        <button disabled={busy}>
                          <Send />
                        </button>
                      </form>
                    </article>
                    <article className="suggest">
                      <h3>Try asking</h3>
                      {[
                        "How many students are registered?",
                        "Show students who haven't paid their fees.",
                        "What is the total pending fee amount?",
                        "Show students from Computer Science.",
                      ].map((x) => (
                        <button key={x} onClick={() => A(x)}>
                          {x}
                        </button>
                      ))}
                      <p>
                        AI can read approved student and fee data. It cannot
                        modify records.
                      </p>
                    </article>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </main>
      {modal && (
        <StudentModal
          student={modal}
          deps={deps}
          close={() => M(null)}
          save={save}
        />
      )}
      {payment && (
        <PaymentModal
          students={feeStudents}
          close={() => PM(false)}
          save={pay}
        />
      )}
    </div>
  );
}
function Heading({ title, sub, action }) {
  return (
    <div className="heading">
      <div>
        <small>CAMPUS MANAGEMENT</small>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action}
    </div>
  );
}
function StudentTable({ rows, compact, actions }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>COURSE</th>
            <th>DEPARTMENT</th>
            {!compact && (
              <>
                <th>TOTAL FEE</th>
                <th>PAID</th>
                <th>PENDING</th>
              </>
            )}
            {actions && <th>ACTIONS</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id}>
              <td>
                <b>{s.full_name}</b>
                <small>{s.email || "ID " + s.id}</small>
              </td>
              <td>{s.course}</td>
              <td>{s.department}</td>
              {!compact && (
                <>
                  <td>{money(s.total_fee)}</td>
                  <td>{money(s.paid_fee)}</td>
                  <td>{money(s.pending_fee)}</td>
                </>
              )}
              {actions && (
                <td>
                  <button className="tiny" onClick={() => actions.edit(s)}>
                    <Pencil size={14} />
                  </button>
                  <button className="tiny" onClick={() => actions.del(s)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">No records found.</p>}
    </div>
  );
}
function StudentModal({ student, deps, close, save }) {
  const [f, F] = useState({
      full_name: student.full_name || "",
      email: student.email || "",
      phone: student.phone || "",
      department_id: student.department_id || deps[0]?.id || "",
      course: student.course || "",
      admission_date: student.admission_date || today(),
      total_fee: student.total_fee || "",
    }),
    [err, E] = useState("");
  function ch(e) {
    F({ ...f, [e.target.name]: e.target.value });
  }
  async function submit(e) {
    e.preventDefault();
    try {
      await save(f);
    } catch (x) {
      E(x.message);
    }
  }
  return (
    <Modal
      close={close}
      title={student.id ? "Edit student" : "Add student"}
      submit={submit}
      error={err}
    >
      <label>
        Full name
        <input name="full_name" value={f.full_name} onChange={ch} required />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          value={f.email}
          onChange={ch}
          required
        />
      </label>
      <label>
        Phone
        <input name="phone" value={f.phone} onChange={ch} />
      </label>
      <label>
        Department
        <select name="department_id" value={f.department_id} onChange={ch}>
          {deps.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Course
        <input name="course" value={f.course} onChange={ch} required />
      </label>
      <label>
        Admission date
        <input
          type="date"
          name="admission_date"
          value={f.admission_date}
          onChange={ch}
          required
        />
      </label>
      <label>
        Total fee
        <input
          type="number"
          min="0"
          name="total_fee"
          value={f.total_fee}
          onChange={ch}
          required
        />
      </label>
    </Modal>
  );
}
function PaymentModal({ students, close, save }) {
  const [f, F] = useState({
      student_id: students[0]?.id || "",
      amount: "",
      payment_date: today(),
      payment_method: "UPI",
      reference_no: "",
    }),
    [err, E] = useState("");
  function ch(e) {
    F({ ...f, [e.target.name]: e.target.value });
  }
  async function submit(e) {
    e.preventDefault();
    try {
      await save(f);
    } catch (x) {
      E(x.message);
    }
  }
  return (
    <Modal close={close} title="Record fee payment" submit={submit} error={err}>
      <label>
        Student
        <select name="student_id" value={f.student_id} onChange={ch}>
          {students.map((s) => (
            <option value={s.id} key={s.id}>
              {s.full_name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Amount
        <input
          type="number"
          min=".01"
          step=".01"
          name="amount"
          value={f.amount}
          onChange={ch}
          required
        />
      </label>
      <label>
        Payment date
        <input
          type="date"
          name="payment_date"
          value={f.payment_date}
          onChange={ch}
        />
      </label>
      <label>
        Method
        <select name="payment_method" value={f.payment_method} onChange={ch}>
          {["UPI", "Cash", "Bank Transfer", "Card"].map((x) => (
            <option>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Reference
        <input name="reference_no" value={f.reference_no} onChange={ch} />
      </label>
    </Modal>
  );
}
function Modal({ close, title, submit, error, children }) {
  return (
    <div
      className="backdrop"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" onClick={close}>
            ✕
          </button>
        </div>
        {children}
        {error && <p className="error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button type="submit">Save</button>
        </div>
      </form>
    </div>
  );
}
