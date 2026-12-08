import { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid";


const DB_URL = "https://fgff-cf99c-default-rtdb.europe-west1.firebasedatabase.app";

const emptyBook = { title: "", author: "", year: "", isbn: "", price: "" };

function App() {
  const [books, setBooks] = useState([]);
  const [book, setBook] = useState(emptyBook);
  const [open, setOpen] = useState(false);

  const checkResponse = (response) => {
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return response.json();
  };

  const fetchBooks = () => {
    fetch(`${DB_URL}/books.json`)
      .then(checkResponse)
      // Firebase returns an object keyed by id (or null if empty): turn it into an array
      .then((data) =>
        setBooks(Object.entries(data || {}).map(([id, value]) => ({ ...value, id })))
      )
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const addBook = () => {
    fetch(`${DB_URL}/books.json`, {
      method: "POST",
      body: JSON.stringify(book),
    })
      .then(checkResponse)
      .then(() => {
        fetchBooks();
        setBook(emptyBook);
        setOpen(false);
      })
      .catch((error) => console.error(error));
  };

  const deleteBook = (id) => {
    fetch(`${DB_URL}/books/${id}.json`, { method: "DELETE" })
      .then(checkResponse)
      .then(fetchBooks)
      .catch((error) => console.error(error));
  };

  const handleChange = (event) => {
    setBook({ ...book, [event.target.name]: event.target.value });
  };

  // sorting and column filtering are built into DataGrid
  const columns = [
    { field: "title", headerName: "Title", flex: 2 },
    { field: "author", headerName: "Author", flex: 2 },
    { field: "year", headerName: "Year", flex: 1 },
    { field: "isbn", headerName: "Isbn", flex: 1.5 },
    {
      field: "price",
      headerName: "Price",
      type: "number",
      flex: 1,
      valueGetter: (value) => Number(value), // sort prices as numbers, not text
      valueFormatter: (value) => String(value),
    },
    {
      field: "delete",
      headerName: "",
      sortable: false,
      filterable: false,
      width: 80,
      renderCell: (params) => (
        <IconButton color="error" aria-label="Delete book" onClick={() => deleteBook(params.row.id)}>
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Bookstore</Typography>
        </Toolbar>
      </AppBar>

      <div style={{ textAlign: "center", margin: 10 }}>
        <Button variant="outlined" onClick={() => setOpen(true)}>
          Add book
        </Button>
      </div>

      <div style={{ height: 400, width: "90%", margin: "0 auto" }}>
        <DataGrid rows={books} columns={columns} />
      </div>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>New book</DialogTitle>
        <DialogContent>
          {Object.keys(emptyBook).map((field) => (
            <TextField
              key={field}
              name={field}
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              value={book[field]}
              onChange={handleChange}
              variant="standard"
              margin="dense"
              fullWidth
            />
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={addBook}>Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default App;
