import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // ✅ correct import
import "./FinalLeaderboard.css";

const FinalResultList = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/codesurgeon/finalresults");
        setResults(res.data);
      } catch (err) {
        console.error("❌ Error fetching final results:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  // ✅ Function to generate Professional PDF
 const downloadPDF = () => {
  const doc = new jsPDF();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("MINDMESH'25", doc.internal.pageSize.getWidth() / 2, 20, {
    align: "center",
  });

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CodeSurgeon Final Results", doc.internal.pageSize.getWidth() / 2, 30, {
    align: "center",
  });

  // // Subtitle (date generated)
  // doc.setFontSize(11);
  // doc.setFont("helvetica", "normal");
  // const date = new Date().toLocaleDateString();
  // doc.text(`Generated on: ${date}`, doc.internal.pageSize.getWidth() / 2, 28, {
  //   align: "center",
  // });

  // Table Columns
  const tableColumn = ["#", "Name", "College", "Email", "Mobile", "Score"];
  const tableRows = [];

  results.forEach((record, index) => {
    const p = record.participant || record;
    const rowData = [
      index + 1,
      p?.name || "Unknown",
      p?.college || "Unknown",
      p?.email || "Unknown",
      p?.mobile || "Unknown",
      record.score,
    ];
    tableRows.push(rowData);
  });

  // ✅ Use autoTable helper
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [41, 128, 185], // Blue header
      textColor: [255, 255, 255],
      halign: "center",
    },
    bodyStyles: {
      halign: "center",
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245], // Light gray striping
    },
    margin: { top: 30 },
  });

  // Footer with page number
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() - 20,
      doc.internal.pageSize.getHeight() - 10,
      { align: "right" }
    );
  }

  // ✅ Signature section
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const marginleft = 25;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");

  // Left (Judge)
  doc.text("____________________", margin, pageHeight - 33);
  doc.text("Signature of Judge", marginleft, pageHeight - 25);

  // Right (Staff In-charge)
  const rightX = doc.internal.pageSize.getWidth() - 70;
  const rightX1 = doc.internal.pageSize.getWidth() - 72;
  doc.text("____________________", rightX, pageHeight - 33);
  doc.text("Signature of Staff In-charge", rightX1, pageHeight - 25);

  doc.save("FinalResults.pdf");
};

  if (loading) return <p>Loading results...</p>;
  if (!results.length) return <p>No results found.</p>;

  return (
    <div className="final-results-container">
      <div className="header-flex">
        <h2>CodeSurgeon Final Results 🏆</h2>
        <button className="download-btn" onClick={downloadPDF}>
          📥 Download PDF
        </button>
      </div>

      <table className="final-results-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>College</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Total Score</th>
          </tr>
        </thead>
        <tbody>
          {results.map((record, index) => {
            const p = record.participant || record;
            return (
              <tr key={record._id}>
                <td>{index + 1}</td>
                <td>{p?.name || "Unknown"}</td>
                <td>{p?.college || "Unknown"}</td>
                <td>{p?.email || "Unknown"}</td>
                <td>{p?.mobile || "Unknown"}</td>
                <td>{record.score}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FinalResultList;
