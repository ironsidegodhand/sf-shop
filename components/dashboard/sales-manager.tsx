"use client";

import { useMemo, useState } from "react";
import type { SerializedProduct, SerializedSale } from "@/lib/dashboard-data";

type SalesManagerProps = {
  products: SerializedProduct[];
  initialSales: SerializedSale[];
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function escapeCsv(value: string | number) {
  const stringValue = String(value ?? "");
  if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
    return `"${stringValue.replaceAll('"', '""')}"`;
  }

  return stringValue;
}

export function SalesManager({ products, initialSales }: SalesManagerProps) {
  const [sales, setSales] = useState(initialSales);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duration, setDuration] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState(formatDateInput(new Date()));

  const filteredSales = useMemo(() => {
    const now = new Date();

    return sales.filter((sale) => {
      const saleDate = new Date(sale.createdAt);

      if (duration === "today") {
        return saleDate.toDateString() === now.toDateString();
      }

      if (duration === "7d") {
        const threshold = new Date(now);
        threshold.setDate(now.getDate() - 7);
        return saleDate >= threshold;
      }

      if (duration === "30d") {
        const threshold = new Date(now);
        threshold.setDate(now.getDate() - 30);
        return saleDate >= threshold;
      }

      if (duration === "custom") {
        const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
        const to = dateTo ? new Date(`${dateTo}T23:59:59`) : null;

        if (from && saleDate < from) {
          return false;
        }

        if (to && saleDate > to) {
          return false;
        }
      }

      return true;
    });
  }, [sales, duration, dateFrom, dateTo]);

  const totals = useMemo(() => {
    return filteredSales.reduce(
      (accumulator, sale) => {
        accumulator.revenue += sale.totalAmount;
        accumulator.units += sale.quantity;
        return accumulator;
      },
      { revenue: 0, units: 0 },
    );
  }, [filteredSales]);

  async function handleSaleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setMessage("");

    const payload = {
      productId: String(formData.get("productId") ?? ""),
      quantity: Number(formData.get("quantity") ?? 0),
      soldBy: String(formData.get("soldBy") ?? ""),
      customerName: String(formData.get("customerName") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    };

    const response = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to record sale.");
      return;
    }

    setSales((current) => [result.sale, ...current]);
    setMessage("Sale recorded successfully.");
  }

  function handleExportCsv() {
    if (filteredSales.length === 0) {
      setMessage("No sales transactions match the selected date range.");
      return;
    }

    const header = [
      "Transaction Date",
      "Product",
      "Quantity",
      "Unit Price",
      "Total Amount",
      "Sold By",
      "Customer Name",
      "Notes",
    ];

    const rows = filteredSales.map((sale) => [
      new Date(sale.createdAt).toISOString(),
      sale.productName,
      sale.quantity,
      sale.unitPrice,
      sale.totalAmount,
      sale.soldBy,
      sale.customerName,
      sale.notes,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((value) => escapeCsv(value)).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const suffix =
      duration === "custom"
        ? `${dateFrom || "start"}_${dateTo || "end"}`
        : duration;

    link.href = url;
    link.download = `sales-transactions-${suffix}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="management-grid">
      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Sales workflow</p>
            <h3>Enter a new sale</h3>
          </div>
        </div>

        <form className="admin-form" action={handleSaleSubmit}>
          <div className="form-grid">
            <label>
              Product
              <select defaultValue="" name="productId" required>
                <option disabled value="">
                  Select product
                </option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.quantity} in stock
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity sold
              <input min="1" name="quantity" type="number" placeholder="1" required />
            </label>
            <label>
              Sold by
              <input defaultValue="Main Admin" name="soldBy" placeholder="Staff name" required />
            </label>
            <label>
              Customer name
              <input name="customerName" placeholder="Customer or company" />
            </label>
          </div>
          <label>
            Notes
            <textarea name="notes" rows={4} placeholder="Payment, pickup, or delivery notes" />
          </label>
          <button className="topbar-button topbar-button-dark" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Record sale"}
          </button>
          {message ? <p className="form-feedback">{message}</p> : null}
        </form>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Selected range</p>
            <h3>Sales summary</h3>
          </div>
        </div>
        <div className="summary-stack">
          <div className="summary-card">
            <span>Total revenue</span>
            <strong>{formatCurrency(totals.revenue)}</strong>
          </div>
          <div className="summary-card">
            <span>Units sold</span>
            <strong>{totals.units}</strong>
          </div>
          <div className="summary-card">
            <span>Total sales entries</span>
            <strong>{filteredSales.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Export transactions</p>
            <h3>Download sales CSV by duration</h3>
          </div>
        </div>

        <div className="sales-export-hero">
          <div className="sales-export-copy">
            <p className="sales-export-text">
              Filter transactions by preset duration or a custom date range, then export a clean CSV for reporting, finance review, or audit trails.
            </p>
          </div>
          <div className="sales-export-actions">
            <div className="sales-export-stat">
              <span>Transactions</span>
              <strong>{filteredSales.length}</strong>
            </div>
            <button className="topbar-button topbar-button-dark" onClick={handleExportCsv} type="button">
              Download CSV
            </button>
          </div>
        </div>

        <div className="sales-filter-grid">
          <label className="sales-filter-field sales-filter-field-wide">
            Duration
            <div className="sales-duration-pills" role="tablist" aria-label="Sales duration filter">
              {[
                { value: "all", label: "All" },
                { value: "today", label: "Today" },
                { value: "7d", label: "7 days" },
                { value: "30d", label: "30 days" },
                { value: "custom", label: "Custom" },
              ].map((option) => (
                <button
                  aria-pressed={duration === option.value}
                  className={duration === option.value ? "sales-duration-pill is-active" : "sales-duration-pill"}
                  key={option.value}
                  onClick={() => setDuration(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <select
              className="sales-duration-select"
              onChange={(event) => setDuration(event.target.value)}
              value={duration}
            >
              <option value="all">All transactions</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="custom">Custom range</option>
            </select>
          </label>

          <label className="sales-filter-field">
            Date from
            <input
              disabled={duration !== "custom"}
              onChange={(event) => setDateFrom(event.target.value)}
              type="date"
              value={dateFrom}
            />
          </label>

          <label className="sales-filter-field">
            Date to
            <input
              disabled={duration !== "custom"}
              onChange={(event) => setDateTo(event.target.value)}
              type="date"
              value={dateTo}
            />
          </label>
        </div>
      </section>

      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Transaction log</p>
            <h3>Track filtered sales</h3>
          </div>
        </div>

        <div className="sale-list">
          {filteredSales.map((sale) => (
            <article className="sale-item sale-item-detailed" key={sale.id}>
              <div className="sale-item-main">
                <strong>{sale.productName}</strong>
                <p>
                  {sale.quantity} units sold by {sale.soldBy}
                </p>
                <div className="sale-item-tags">
                  <span>{sale.customerName || "Walk-in customer"}</span>
                  <span>{sale.quantity} units</span>
                </div>
              </div>
              <div className="sale-item-side">
                <strong>{formatCurrency(sale.totalAmount)}</strong>
                <p>{formatDate(sale.createdAt)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
