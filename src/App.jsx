import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import axios from "axios";
import toast from "react-hot-toast";

function App() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerData, setCustomerData] = useState({
    id: null,
    name: "",
    email: "",
    balance: "",
  });

  /* ---------------- Fetch Customers ---------------- */
  const getAllCustomers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/customers");
      setCustomers(res.data);
    } catch (err) {
      toast.error("Failed to load customers");
    }
  };

  useEffect(() => {
    getAllCustomers();
  }, []);

  /* ---------------- Search ---------------- */
  const filteredData = useMemo(() => {
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [customers, search]);

  /* ---------------- Pagination ---------------- */
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 5;

  const paginatedData = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, pageIndex]);

  const totalPages = Math.ceil(filteredData.length / pageSize);

  /* ---------------- Table ---------------- */
  const columns = useMemo(
    () => [
      { accessorKey: "id", header: "ID" },
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
      { accessorKey: "balance", header: "Balance" },
      {
        header: "Edit",
        cell: ({ row }) => (
          <button
            className="editBtn"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </button>
        ),
      },
      {
        header: "Delete",
        cell: ({ row }) => (
          <button
            className="deleteBtn"
            onClick={() => handleDelete(row.original)}
          >
            Delete
          </button>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: paginatedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  /* ---------------- Handlers ---------------- */
  const openModal = () => setIsModalOpen(true);

  const closeModal = () => {
    setIsModalOpen(false);
    setCustomerData({ id: null, name: "", email: "", balance: "" });
  };

  const handleChange = (e) => {
    setCustomerData({ ...customerData, [e.target.name]: e.target.value });
  };

  const handleEdit = (customer) => {
    setCustomerData(customer);
    openModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerData.name || !customerData.email || !customerData.balance) {
      toast.error("All fields are required");
      return;
    }

    try {
      if (customerData.id) {
        await axios.put(
          `http://localhost:8080/customers/${customerData.id}`,
          customerData
        );
        toast.success("Customer updated");
      } else {
        await axios.post("http://localhost:8080/customers", customerData);
        toast.success("Customer added");
      }
      closeModal();
      getAllCustomers();
    } catch {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async (customer) => {
    if (window.confirm("Delete this customer?")) {
      await axios.delete(
        `http://localhost:8080/customers/${customer.id}`
      );
      toast.success("Customer deleted");
      getAllCustomers();
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="main-container">
      <h2>Customer Management</h2>

      <div className="search-panel">
        <input
          className="search-input"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn" onClick={openModal}>
          Add Customer
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="addPopUp">
            <span className="closebtn" onClick={closeModal}>
              &times;
            </span>
            <h3>{customerData.id ? "Update" : "Add"} Customer</h3>

            <form onSubmit={handleSubmit}>
              <input
                name="name"
                placeholder="Name"
                className="popupInput"
                value={customerData.name}
                onChange={handleChange}
              />
              <input
                name="email"
                placeholder="Email"
                className="popupInput"
                value={customerData.email}
                onChange={handleChange}
              />
              <input
                name="balance"
                placeholder="Balance"
                className="popupInput"
                value={customerData.balance}
                onChange={handleChange}
              />

              <button type="submit" className="addCustomer">
                {customerData.id ? "Update" : "Add"} Customer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <table className="table">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th key={header.id}>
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
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(
                    cell.column.columnDef.cell,
                    cell.getContext()
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="paginationdiv">
        <button disabled={pageIndex === 0} onClick={() => setPageIndex(0)}>
          First
        </button>
        <button
          disabled={pageIndex === 0}
          onClick={() => setPageIndex(pageIndex - 1)}
        >
          Prev
        </button>
        <span>
          Page {pageIndex + 1} of {totalPages}
        </span>
        <button
          disabled={pageIndex + 1 >= totalPages}
          onClick={() => setPageIndex(pageIndex + 1)}
        >
          Next
        </button>
        <button
          disabled={pageIndex + 1 >= totalPages}
          onClick={() => setPageIndex(totalPages - 1)}
        >
          Last
        </button>
      </div>
    </div>
  );
}

export default App;
