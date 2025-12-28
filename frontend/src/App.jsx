import { useState, useEffect } from "react";
import { PieChart, Pie, Tooltip, Cell, Legend } from "recharts";

const COLORS = ["#28a745", "#dc3545"]; // green=Income, red=Expense
const CATEGORY_COLORS = ["#ff6384", "#36a2eb", "#ffcd56", "#4bc0c0", "#9966ff"];

const conversionRates = {
  HUF: 1,
  EUR: 393,
  USD: 400
};

function App() {
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Income");
  const [category, setCategory] = useState("");
  const [currency, setCurrency] = useState("HUF");
  const [dark, setDark] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/transactions");
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
    }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const addTransaction = async () => {
    if (!title || !amount || !category) return;
    try {
      await fetch("http://localhost:5000/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, amount: parseFloat(amount), type, category }),
      });
      setTitle(""); setAmount(""); setCategory("");
      fetchTransactions();
    } catch (err) {
      console.error("Failed to add transaction:", err);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/transactions/${id}`, { method: "DELETE" });
      fetchTransactions();
    } catch (err) {
      console.error("Failed to delete transaction:", err);
    }
  };

  const convertAmount = (amt) => {
    const converted = amt / conversionRates[currency];
    return currency === "HUF" ? converted.toFixed(0) : converted.toFixed(2);
  };

  // Income vs Expense pie
  const pieData = [
    {
      name: "Income",
      value: transactions.filter(t => t.type === "Income")
        .reduce((a,b) => a + parseFloat(b.amount), 0) / conversionRates[currency]
    },
    {
      name: "Expense",
      value: transactions.filter(t => t.type === "Expense")
        .reduce((a,b) => a + parseFloat(b.amount), 0) / conversionRates[currency]
    }
  ];

  // Expense categories only
  const expenseTransactions = transactions.filter(t => t.type === "Expense");
  const expenseCategories = [...new Set(expenseTransactions.map(t => t.category))];
  const categoryPieData = expenseCategories.map(cat => ({
    name: cat,
    value: expenseTransactions.filter(t => t.category === cat)
      .reduce((a,b) => a + parseFloat(b.amount), 0) / conversionRates[currency]
  }));

  const chartSize = windowWidth < 600 ? 250 : 350;
  const chartRadius = windowWidth < 600 ? 80 : 120;

  const filteredTransactions = filter === "all" ? transactions :
    transactions.filter(t => t.type.toLowerCase() === filter);

  return (
    <div className={dark ? "bg-dark text-light min-vh-100" : "bg-light text-dark min-vh-100"} style={{ transition: "all 0.3s" }}>
      <div className="container-fluid p-3">

        {/* Dark/Light toggle */}
        <div className="mb-3 d-flex justify-content-end">
          <button className="btn btn-secondary" onClick={() => setDark(!dark)}>
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <h1 className="mb-4 text-center">Finance Dashboard</h1>

        {/* Transaction input */}
        <div className="row g-2 mb-3">
          <div className="col-12 col-md-2">
            <input
              className={dark ? "form-control bg-secondary text-light" : "form-control"}
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-2">
            <input
              className={dark ? "form-control bg-secondary text-light" : "form-control"}
              placeholder="Amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-2">
            <select
              className={dark ? "form-select bg-secondary text-light" : "form-select"}
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option>Income</option>
              <option>Expense</option>
            </select>
          </div>
          <div className="col-12 col-md-2">
            <select
              className={dark ? "form-select bg-secondary text-light" : "form-select"}
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {type === "Income" ? (
                <>
                  <option>Salary</option>
                  <option>Bonus</option>
                  <option>Other</option>
                </>
              ) : (
                <>
                  <option>Food</option>
                  <option>Transport</option>
                  <option>Shopping</option>
                  <option>Rent</option>
                  <option>Other</option>
                </>
              )}
            </select>
          </div>
          <div className="col-12 col-md-2">
            <button className="btn btn-primary w-100" onClick={addTransaction}>Add</button>
          </div>
          <div className="col-12 col-md-2">
            <select
              className={dark ? "form-select bg-secondary text-light" : "form-select"}
              value={currency}
              onChange={e => setCurrency(e.target.value)}
            >
              <option value="HUF">HUF</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <p className="text-center">
          Conversion rates: 1 EUR = 393 HUF, 1 USD = 400 HUF
        </p>

        {/* Transaction filter */}
        <div className="mb-3">
          <select
            className={dark ? "form-select bg-secondary text-light w-auto" : "form-select w-auto"}
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {/* Transaction table */}
        <div className="table-responsive mb-5">
          <table className={dark ? "table table-bordered table-dark" : "table table-bordered table-light"}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Amount ({currency})</th>
                <th>Type</th>
                <th>Category</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(t => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{convertAmount(t.amount)}</td>
                  <td>{t.type}</td>
                  <td>{t.category}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteTransaction(t.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">No transactions yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Charts */}
        <h2 className="mb-3 text-center">Summary</h2>
        <div className="d-flex flex-wrap justify-content-center gap-4">
          {/* Income/Expense Pie */}
          <PieChart width={chartSize} height={chartSize}>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={chartRadius}
              label={({ percent }) => `${(percent*100).toFixed(0)}%`}
              labelLine={false}
            >
              {pieData.map((entry,index)=><Cell key={index} fill={COLORS[index]} />)}
            </Pie>
            <Tooltip formatter={(value) => `${value.toFixed(2)} ${currency}`} />
            <Legend />
          </PieChart>

          {/* Expense Categories Pie */}
          <PieChart width={chartSize} height={chartSize}>
            <Pie
              data={categoryPieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={chartRadius}
              label={({ percent }) => `${(percent*100).toFixed(0)}%`}
              labelLine={false}
            >
              {categoryPieData.map((entry,index)=><Cell key={index} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(value) => `${value.toFixed(2)} ${currency}`} />
            <Legend />
          </PieChart>
        </div>
      </div>
    </div>
  );
}

export default App;
