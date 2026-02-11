const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3014;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory database
let boards = [];
let lists = [];
let cards = [];
let labels = [];
let activities = [];

// Initialize with sample data
const sampleLabels = [
  { id: uuidv4(), name: 'Bug', color: '#ef4444' },
  { id: uuidv4(), name: 'Feature', color: '#10b981' },
  { id: uuidv4(), name: 'Improvement', color: '#3b82f6' },
  { id: uuidv4(), name: 'Documentation', color: '#f59e0b' }
];

const sampleBoard = {
  id: uuidv4(),
  name: 'Product Development',
  description: 'Track and manage product development tasks',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  starred: false,
  createdAt: new Date().toISOString()
};

const sampleLists = [
  { id: uuidv4(), boardId: sampleBoard.id, name: 'Backlog', order: 0, createdAt: new Date().toISOString() },
  { id: uuidv4(), boardId: sampleBoard.id, name: 'In Progress', order: 1, createdAt: new Date().toISOString() },
  { id: uuidv4(), boardId: sampleBoard.id, name: 'Code Review', order: 2, createdAt: new Date().toISOString() },
  { id: uuidv4(), boardId: sampleBoard.id, name: 'Done', order: 3, createdAt: new Date().toISOString() }
];

const sampleCards = [
  { id: uuidv4(), listId: sampleLists[0].id, title: 'Design new homepage', description: 'Create wireframes and mockups for the new homepage design', labels: [sampleLabels[1].id], members: ['Alice'], dueDate: null, order: 0, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[0].id, title: 'Setup CI/CD pipeline', description: 'Configure automated testing and deployment', labels: [sampleLabels[1].id], members: ['Bob'], dueDate: null, order: 1, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[1].id, title: 'Implement user authentication', description: 'Add login/signup functionality with JWT tokens', labels: [sampleLabels[1].id], members: ['Charlie'], dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), order: 0, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[1].id, title: 'Fix mobile responsive issues', description: 'Address layout problems on mobile devices', labels: [sampleLabels[0].id], members: ['Alice'], dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), order: 1, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[2].id, title: 'API documentation review', description: 'Review and improve API documentation', labels: [sampleLabels[3].id], members: ['Diana'], dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), order: 0, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[3].id, title: 'Database optimization', description: 'Add indexes and optimize queries for better performance', labels: [sampleLabels[2].id], members: ['Bob'], dueDate: null, order: 0, createdAt: new Date().toISOString() },
  { id: uuidv4(), listId: sampleLists[3].id, title: 'Security audit', description: 'Complete security review of the application', labels: [sampleLabels[0].id], members: ['Charlie'], dueDate: null, order: 1, createdAt: new Date().toISOString() }
];

labels = sampleLabels;
boards = [sampleBoard];
lists = sampleLists;
cards = sampleCards;

// API Routes

// Get all boards
app.get('/api/boards', (req, res) => {
  const boardData = boards.map(board => {
    const boardLists = lists.filter(l => l.boardId === board.id);
    return {
      ...board,
      listCount: boardLists.length,
      cardCount: cards.filter(c => boardLists.some(l => l.id === c.listId)).length
    };
  });
  res.json({ success: true, data: boardData });
});

// Get single board with all data
app.get('/api/boards/:id', (req, res) => {
  const board = boards.find(b => b.id === req.params.id);
  if (!board) {
    return res.status(404).json({ success: false, error: 'Board not found' });
  }
  
  const boardLists = lists.filter(l => l.boardId === board.id).sort((a, b) => a.order - b.order);
  const boardCards = cards.filter(c => boardLists.some(l => l.id === c.listId));
  
  res.json({
    success: true,
    data: {
      ...board,
      lists: boardLists.map(list => ({
        ...list,
        cards: boardCards.filter(c => c.listId === list.id).sort((a, b) => a.order - b.order)
      })),
      labels
    }
  });
});

// Create board
app.post('/api/boards', (req, res) => {
  const backgrounds = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
  ];
  
  const board = {
    id: uuidv4(),
    name: req.body.name || 'New Board',
    description: req.body.description || '',
    background: req.body.background || backgrounds[Math.floor(Math.random() * backgrounds.length)],
    starred: false,
    createdAt: new Date().toISOString()
  };
  
  boards.push(board);
  activities.push({ id: uuidv4(), type: 'board_created', message: `Created board "${board.name}"`, timestamp: new Date().toISOString() });
  res.json({ success: true, data: board });
});

// Update board
app.put('/api/boards/:id', (req, res) => {
  const index = boards.findIndex(b => b.id === req.params.id);
  if (index !== -1) {
    boards[index] = { ...boards[index], ...req.body };
    res.json({ success: true, data: boards[index] });
  } else {
    res.status(404).json({ success: false, error: 'Board not found' });
  }
});

// Delete board
app.delete('/api/boards/:id', (req, res) => {
  const index = boards.findIndex(b => b.id === req.params.id);
  if (index !== -1) {
    const board = boards[index];
    boards.splice(index, 1);
    lists = lists.filter(l => l.boardId !== board.id);
    cards = cards.filter(c => !lists.some(l => l.id === c.listId));
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'Board not found' });
  }
});

// Toggle star
app.put('/api/boards/:id/star', (req, res) => {
  const board = boards.find(b => b.id === req.params.id);
  if (board) {
    board.starred = !board.starred;
    res.json({ success: true, data: board });
  } else {
    res.status(404).json({ success: false, error: 'Board not found' });
  }
});

// Lists
app.get('/api/lists', (req, res) => {
  const { boardId } = req.query;
  let result = lists;
  if (boardId) result = result.filter(l => l.boardId === boardId);
  result = result.sort((a, b) => a.order - b.order);
  res.json({ success: true, data: result });
});

app.post('/api/lists', (req, res) => {
  const boardLists = lists.filter(l => l.boardId === req.body.boardId);
  const list = {
    id: uuidv4(),
    boardId: req.body.boardId,
    name: req.body.name,
    order: boardLists.length,
    createdAt: new Date().toISOString()
  };
  lists.push(list);
  res.json({ success: true, data: list });
});

app.put('/api/lists/:id', (req, res) => {
  const index = lists.findIndex(l => l.id === req.params.id);
  if (index !== -1) {
    lists[index] = { ...lists[index], ...req.body };
    res.json({ success: true, data: lists[index] });
  } else {
    res.status(404).json({ success: false, error: 'List not found' });
  }
});

app.delete('/api/lists/:id', (req, res) => {
  const list = lists.find(l => l.id === req.params.id);
  if (list) {
    lists = lists.filter(l => l.id !== req.params.id);
    cards = cards.filter(c => c.listId !== req.params.id);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'List not found' });
  }
});

// Cards
app.get('/api/cards', (req, res) => {
  const { listId, boardId } = req.query;
  let result = [...cards];
  if (listId) result = result.filter(c => c.listId === listId);
  if (boardId) {
    const boardLists = lists.filter(l => l.boardId === boardId).map(l => l.id);
    result = result.filter(c => boardLists.includes(c.listId));
  }
  res.json({ success: true, data: result });
});

app.get('/api/cards/:id', (req, res) => {
  const card = cards.find(c => c.id === req.params.id);
  if (card) {
    res.json({ success: true, data: card });
  } else {
    res.status(404).json({ success: false, error: 'Card not found' });
  }
});

app.post('/api/cards', (req, res) => {
  const listCards = cards.filter(c => c.listId === req.body.listId);
  const card = {
    id: uuidv4(),
    listId: req.body.listId,
    title: req.body.title,
    description: req.body.description || '',
    labels: req.body.labels || [],
    members: req.body.members || [],
    dueDate: req.body.dueDate || null,
    order: listCards.length,
    createdAt: new Date().toISOString()
  };
  cards.push(card);
  activities.push({ id: uuidv4(), type: 'card_created', message: `Created card "${card.title}"`, timestamp: new Date().toISOString() });
  res.json({ success: true, data: card });
});

app.put('/api/cards/:id', (req, res) => {
  const index = cards.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    cards[index] = { ...cards[index], ...req.body };
    res.json({ success: true, data: cards[index] });
  } else {
    res.status(404).json({ success: false, error: 'Card not found' });
  }
});

app.delete('/api/cards/:id', (req, res) => {
  const index = cards.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    cards.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'Card not found' });
  }
});

// Move card
app.post('/api/cards/:id/move', (req, res) => {
  const { listId, order } = req.body;
  const card = cards.find(c => c.id === req.params.id);
  if (card) {
    const oldListId = card.listId;
    card.listId = listId;
    card.order = order;
    
    // Reorder other cards
    if (oldListId !== listId) {
      cards.filter(c => c.listId === oldListId && c.order > card.order).forEach(c => c.order--);
    }
    cards.filter(c => c.listId === listId && c.order >= order && c.id !== card.id).forEach(c => c.order++);
    
    res.json({ success: true, data: card });
  } else {
    res.status(404).json({ success: false, error: 'Card not found' });
  }
});

// Labels
app.get('/api/labels', (req, res) => {
  res.json({ success: true, data: labels });
});

app.post('/api/labels', (req, res) => {
  const label = {
    id: uuidv4(),
    name: req.body.name,
    color: req.body.color || '#94a3b8'
  };
  labels.push(label);
  res.json({ success: true, data: label });
});

// Activities
app.get('/api/activities', (req, res) => {
  const recent = activities.slice(-50).reverse();
  res.json({ success: true, data: recent });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 KanbanFlow server running on port ${PORT}`);
  console.log(`📋 Modern Kanban board for teams`);
});
