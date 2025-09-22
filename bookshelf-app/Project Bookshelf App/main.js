
// Bookshelf App - main.js
(function () {
  'use strict';

  const STORAGE_KEY = 'bookshelf-app-data';
  /** @type {{id:number,title:string,author:string,year:number,isComplete:boolean}[]} */
  let books = [];
  let query = '';
  
  const $ = (sel) => document.querySelector(sel);

  const form = $('#bookForm,[data-testid="bookForm"]');
  const titleInput = $('#bookFormTitle,[data-testid="bookFormTitleInput"]');
  const authorInput = $('#bookFormAuthor,[data-testid="bookFormAuthorInput"]');
  const yearInput = $('#bookFormYear,[data-testid="bookFormYearInput"]');
  const isCompleteCheckbox = $('#bookFormIsComplete,[data-testid="bookFormIsCompleteCheckbox"]');

  const searchForm = $('#searchBook,[data-testid="searchBookForm"]');
  const searchTitleInput = $('#searchBookTitle,[data-testid="searchBookFormTitleInput"]');

  const incompleteList = $('#incompleteBookList,[data-testid="incompleteBookList"]');
  const completeList = $('#completeBookList,[data-testid="completeBookList"]');

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (e) {
      console.error('Gagal menyimpan ke localStorage:', e);
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      books = raw ? JSON.parse(raw) : [];
    } catch {
      books = [];
    }
  }

  function createBookElement(book) {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-bookid', String(book.id));
    wrapper.setAttribute('data-testid', 'bookItem');

    const h3 = document.createElement('h3');
    h3.setAttribute('data-testid', 'bookItemTitle');
    h3.textContent = book.title;
    wrapper.appendChild(h3);

    const pAuthor = document.createElement('p');
    pAuthor.setAttribute('data-testid', 'bookItemAuthor');
    pAuthor.textContent = `Penulis: ${book.author}`;
    wrapper.appendChild(pAuthor);

    const pYear = document.createElement('p');
    pYear.setAttribute('data-testid', 'bookItemYear');
    pYear.textContent = `Tahun: ${book.year}`;
    wrapper.appendChild(pYear);

    const actions = document.createElement('div');

    const toggleBtn = document.createElement('button');
    toggleBtn.setAttribute('data-testid', 'bookItemIsCompleteButton');
    toggleBtn.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    toggleBtn.addEventListener('click', () => {
      toggleBookStatus(book.id);
    });
    actions.appendChild(toggleBtn);

    const delBtn = document.createElement('button');
    delBtn.setAttribute('data-testid', 'bookItemDeleteButton');
    delBtn.textContent = 'Hapus Buku';
    delBtn.addEventListener('click', () => {
      if (confirm('Hapus buku ini?')) {
        deleteBook(book.id);
      }
    });
    actions.appendChild(delBtn);

    // Fitur opsional: edit buku
    const editBtn = document.createElement('button');
    editBtn.setAttribute('data-testid', 'bookItemEditButton');
    editBtn.textContent = 'Edit Buku';
    editBtn.addEventListener('click', () => {
      editBookPrompt(book.id);
    });
    actions.appendChild(editBtn);

    wrapper.appendChild(actions);
    return wrapper;
  }

  function render() {
    if (!incompleteList || !completeList) return;

    // Kosongkan contoh bawaan dan isi ulang
    incompleteList.innerHTML = '';
    completeList.innerHTML = '';

    let data = books;
    if (query && query.trim() !== '') {
      const q = query.trim().toLowerCase();
      data = data.filter((b) => b.title.toLowerCase().includes(q));
    }

    for (const book of data) {
      const el = createBookElement(book);
      if (book.isComplete) {
        completeList.appendChild(el);
      } else {
        incompleteList.appendChild(el);
      }
    }
  }

  function addBook({ title, author, year, isComplete }) {
    const id = Date.now();
    const payload = {
      id,
      title: String(title),
      author: String(author),
      year: Number(year),
      isComplete: Boolean(isComplete),
    };
    books.push(payload);
    save();
    render();
  }

  function toggleBookStatus(id) {
    const idx = books.findIndex((b) => String(b.id) === String(id));
    if (idx !== -1) {
      books[idx].isComplete = !books[idx].isComplete;
      save();
      render();
    }
  }

  function deleteBook(id) {
    books = books.filter((b) => String(b.id) !== String(id));
    save();
    render();
  }

  function editBookPrompt(id) {
    const book = books.find((b) => String(b.id) === String(id));
    if (!book) return;
    const title = prompt('Judul:', book.title);
    if (title == null) return;
    const author = prompt('Penulis:', book.author);
    if (author == null) return;
    const yearStr = prompt('Tahun:', String(book.year));
    if (yearStr == null) return;

    const year = Number(yearStr);
    if (!Number.isFinite(year)) {
      alert('Tahun harus berupa angka.');
      return;
    }

    book.title = title.trim();
    book.author = author.trim();
    book.year = year;
    save();
    render();
  }

  // Handlers
  function onFormSubmit(e) {
    e.preventDefault();
    if (!titleInput || !authorInput || !yearInput) return;

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const year = Number(yearInput.value);
    const isComplete = isCompleteCheckbox ? Boolean(isCompleteCheckbox.checked) : false;

    if (!title || !author || !Number.isFinite(year)) {
      alert('Lengkapi judul, penulis, dan tahun (angka).');
      return;
    }

    addBook({ title, author, year, isComplete });
    try { form.reset(); } catch {}
  }

  function onSearchSubmit(e) {
    e.preventDefault();
    if (!searchTitleInput) return;
    query = searchTitleInput.value || '';
    render();
  }

  function onSearchInput() {
    query = searchTitleInput.value || '';
    render();
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    load();
    render();

    if (form) form.addEventListener('submit', onFormSubmit);
    if (searchForm) searchForm.addEventListener('submit', onSearchSubmit);
    if (searchTitleInput) searchTitleInput.addEventListener('input', onSearchInput);
  });
})();
