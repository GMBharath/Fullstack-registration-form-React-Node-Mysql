import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPenToSquare } from "@fortawesome/free-solid-svg-icons";

import React, { useEffect, useMemo, useState } from "react";
import {
  useTable,
  tableFeatures,
  flexRender,
} from "@tanstack/react-table";
import { formatDisplayDate } from "../utils/formHelpers";
import EditUserPage from "./EditUserPage";

const PAGE_SIZE = 10;

const cellStyle = {
  border: "1px solid #e5e7eb",
  padding: "9px 12px",
  fontSize: "13px",
  textAlign: "left",
  color: "#111827",
  whiteSpace: "nowrap",
};


const pageButtonStyle = (active, disabled) => ({
  height: "32px",
  minWidth: "32px",
  padding: "0 10px",
  borderRadius: "6px",
  border: "1px solid #1e3a8a",
  backgroundColor: active ? "#1e3a8a" : "#ffffff",
  color: active ? "#ffffff" : "#1e3a8a",
  fontSize: "13px",
  fontWeight: "600",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.45 : 1,
});

function Dashboard({ user, onLogout }) {

   const isAdmin = user?.role === "admin";
  const [editingUser, setEditingUser] = useState(() => {
    
    try {
      const saved = localStorage.getItem("editingUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget,setDeleteTarget] =useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchUsers = async () => {
  
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(`${res.status}: ${data.error || res.statusText}`);
      }

      setUsers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [isAdmin]);


  
  const confirmDelete = async () => {
  if (!deleteTarget) return;

  const sendDelete = (token) =>
    fetch(`http://localhost:5000/api/users/${deleteTarget.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

  try {
    let token = localStorage.getItem("token");
    let res = await sendDelete(token);

    if (res.status === 401) {
      const refreshRes = await fetch("http://localhost:5000/api/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (!refreshRes.ok) throw new Error("Session expired. Please log in again.");
      const refreshData = await refreshRes.json();
      token = refreshData.token;
      localStorage.setItem("token", token);
      res = await sendDelete(token);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(`${res.status}: ${data.error || res.statusText}`);
    }

    await fetchUsers();
    setDeleteTarget(null);
    setSuccessMessage("Employee record deleted successfully.");
setTimeout(() => setSuccessMessage(""), 3000);

  } catch (err) {
    setError(err.message);
    setDeleteTarget(null);
  }
};

  
const openEdit = (rowUser) => {
  localStorage.setItem("editingUser", JSON.stringify(rowUser));
  setEditingUser(rowUser);
};

const closeEdit = () => {
  localStorage.removeItem("editingUser");
  setEditingUser(null);
};
const filteredUsers = useMemo(() => {
  
    const visibleUsers =users.filter(
      (row) => String(row.id) !== String(user.id) && row.role !== "admin"
    );
    const query = search.trim().toLowerCase();
    if (!query) return visibleUsers;

    return visibleUsers.filter((row) => {
      const genderCode = String(row.gender || "").trim().toUpperCase();
      const genderLabel =
        genderCode === "M" ? "Male" : genderCode === "F" ? "Female" : row.gender;

      return [
        row.id,
        row.first_name,
        row.last_name,
        genderLabel,
        row.email,
        row.phone_number,
        row.skill,
        row.hobby,
        row.address,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [users, search,user.id]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const columns = useMemo(() => [
      {
  header: "ID",
  id: "serial",
  cell: (info) => (safePage - 1) * PAGE_SIZE + info.row.index + 1,
},

      { header: "First Name", accessorKey: "first_name" },
      { header: "Last Name", accessorKey: "last_name" },
      {
        header: "DOB",
        accessorKey: "dob",
        cell: (info) => {
          const val = info.getValue();
          return val ? formatDisplayDate(String(val).slice(0, 10)) : "";
        },
      },
      {
        header: "Gender",
        accessorKey: "gender",
        cell: (info) => {
          const val = String(info.getValue() || "").trim().toUpperCase();
          if (val === "M") return "Male";
          if (val === "F") return "Female";
          return info.getValue() || "";
        },
      },
      { header: "Email", accessorKey: "email" },
      { header: "Phone", accessorKey: "phone_number" },
      { header: "Skill", accessorKey: "skill" },
      { header: "Hobby", accessorKey: "hobby" },
      { header: "Address", accessorKey: "address" },
      {
  header: "Delete",
  id: "delete",
  cell: (info) => {
    const rowUser = info.row.original;
    const isSelf = String(rowUser.id) === String(user.id);

    return (
      <button
        type="button"
        disabled={isSelf}
        title={`Delete ${rowUser.first_name}`}
        onClick={() => setDeleteTarget(rowUser)}
        style={{
          height: "28px",
          minWidth: "32px",
          padding: "0 8px",
          borderRadius: "5px",
          border: "1px solid #fecaca",
          backgroundColor: "#ffffff",
          fontSize: "14px",
          cursor: isSelf ? "not-allowed" : "pointer",
          opacity: isSelf ? 0.4 : 1,
        }}
      >
        <FontAwesomeIcon icon={faTrash} style={{ color: "#dc2626" }} />

      </button>
    );
  },
},

            {
        header: "Action",
        id: "action",
        cell: (info) => {
          const rowUser = info.row.original;

          return (
            <button
              type="button"
              title={`Edit ${rowUser.first_name}`}
              aria-label={`Edit ${rowUser.first_name}`}
              onClick={() => openEdit(rowUser)}
              style={{
                height: "28px",
                minWidth: "32px",
                padding: "0 8px",
                borderRadius: "5px",
                border: "1px solid #d1d5db",
                backgroundColor: "#ffffff",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              <FontAwesomeIcon icon={faPenToSquare} style={{ color: "#1e3a8a" }} />

            </button>
          );
        },
      },

    ],
    [safePage, user.id]
  );

  const paginatedUsers = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const features = useMemo(() => tableFeatures({}), []);

  const table = useTable({
    features,
    data: paginatedUsers,
    columns,
  });

  const startRow =
    filteredUsers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endRow = Math.min(safePage * PAGE_SIZE, filteredUsers.length);
    if (editingUser) {
    return (
            <EditUserPage
        selectedUser={editingUser}
        onLogout={() => {
          localStorage.removeItem("editingUser");
          onLogout();
        }}
        onCancel={closeEdit}
        onSaveSuccess={(updatedUser) => {
          setUsers((prev) =>
            prev.map((item) =>
              item.id === updatedUser.id ? updatedUser : item
            )
          );
          closeEdit();
        }}
      />

    );
  }


  return (
        <div
      style={{
        display: "flex",
        width: "100%",
        minHeight: "100vh",
        margin: 0,
        backgroundColor: "#ffffff",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >

            <aside
        style={{
          width: "220px",
          flexShrink: 0,
          backgroundColor: "#1e3a8a",
          color: "#ffffff",
          padding: "24px 16px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "6px",
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: "600",
            letterSpacing: "0.02em",
          }}
        >
          Dashboard
        </div>

        <button
          type="button"
          style={{
            width: "100%",
            padding: "10px 14px",
            border: "none",
            borderRadius: "6px",
            backgroundColor: "transparent",
            color: "#dbeafe",
            fontSize: "14px",
            fontWeight: "500",
            textAlign: "center",
            cursor: "pointer",
          }}
        >
          Main Menu
        </button>
      </aside>

      {deleteTarget && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0, 0, 0, 0.4)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 50,
    }}
  >
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        padding: "22px 26px",
        width: "340px",
        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
        textAlign: "center",
      }}
    >
      <p style={{ margin: "0 0 18px", fontSize: "14px", color: "#111827" }}>
        Are you sure you want to delete this employee ?
      </p>

      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
        <button
          type="button"
          onClick={() => setDeleteTarget(null)}
          style={{
            height: "34px",
            padding: "0 18px",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            backgroundColor: "#ffffff",
            color: "#374151",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          No
        </button>

        <button
          type="button"
          onClick={confirmDelete}
          style={{
            height: "34px",
            padding: "0 18px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#1fa140",
            color: "#ffffff",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          Yes
        </button>
      </div>
    </div>
  </div>
)}

      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "24px 32px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
            style={{
              height: "36px",
              minWidth: "40px",
              padding: "0 12px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              backgroundColor: "#ffffff",
              color: "#1e3a8a",
              fontSize: "16px",
              fontWeight: "600",
              lineHeight: 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            ➜]
          </button>
        </div>

        {error && (
          <p style={{ color: "#dc2626", fontSize: "13px", margin: "0 0 12px" }}>
            {error}
          </p>
        )}{successMessage && (
  <div
    style={{
      position: "fixed",
      top: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      display: "flex",
      alignItems: "left",
      gap: "12px",
      backgroundColor: "#ffffff",
      borderLeft: "5px solid #22c55e",
      borderRadius: "6px",
      padding: "12px 20px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
      color: "#1f2937",
      fontSize: "14px",
      fontWeight: "500",
      zIndex: 60,
    }}
  >
    <span
      style={{
        width: "20px",
        height: "20px",
        borderRadius: "50%",
        backgroundColor: "#22c55e",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.5 6.2L5 8.7L9.5 3.5"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
    <span>{successMessage}</span>
  </div>
)}


        {isAdmin && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: "8px",
              }}
            >
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search users..."
                aria-label="Search users"
                style={{
                  width: "240px",
                  height: "34px",
                  padding: "6px 10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "13px",
                  color: "#111827",
                  backgroundColor: "#ffffff",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id} style={{ backgroundColor: "#eff6ff" }}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          style={{
                            ...cellStyle,
                            fontWeight: "600",
                            color: "#1e3a8a",
                          }}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length}
                        style={{
                          ...cellStyle,
                          textAlign: "center",
                          color: "#6b7280",
                        }}
                      >
                        No matching users found
                      </td>
                    </tr>
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <tr key={row.id}>
                        {row.getAllCells().map((cell) => (
                          <td key={cell.id} style={cellStyle}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "14px",
                fontSize: "13px",
                color: "#374151",
              }}
            >
              <span>
                Showing {startRow}–{endRow} of {filteredUsers.length} users
              </span>

              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                  style={pageButtonStyle(false, safePage === 1)}
                >
                  ◀
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setCurrentPage(pageNumber)}
                      style={pageButtonStyle(pageNumber === safePage, false)}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage(safePage + 1)}
                  style={pageButtonStyle(false, safePage === totalPages)}
                >
                  ▶
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
