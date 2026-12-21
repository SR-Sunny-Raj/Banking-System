require('dotenv').config();
const compression = require('compression');
const express = require('express');
const mongoose = require('mongoose');
const app = express();

let flag = '0';
let newflag = '0';

app.disable('x-powered-by');
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(
  express.static('public', {
    maxAge: '7d',
    etag: true,
  })
);
app.set('view engine', 'ejs');

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('MONGODB_URI is not defined in environment variables.');
  process.exit(1);
}

// Customer Schema
const customerSchema = new mongoose.Schema({
  name: String,
  mail: { type: String, index: true },
  balance: Number,
});

// Transaction Schema
const transactionSchema = new mongoose.Schema({
  senderName: String,
  receiverName: String,
  amount: Number,
  dateTime: String,
});

// Models
const Transaction = mongoose.model('Transaction', transactionSchema);
const Customer = mongoose.model('Customer', customerSchema);

// Dummy Customers
const dummyCustomers = [
  { name: 'Sunny Raj', mail: 'sraj1333.sr@gmail.com', balance: 80000 },
  { name: 'Sudipto Ghosh', mail: 'sghosh@mail.com', balance: 90000 },
  { name: 'Sunny Soni', mail: 'ssoni@mail.com', balance: 70000 },
  { name: 'Sanket Prakher', mail: 'sprakher@mail.com', balance: 60000 },
  { name: 'Vidit Vaibhav', mail: 'vvaibhavn@mail.com', balance: 40000 },
  { name: 'Simran Parveen', mail: 'sparveen@mail.com', balance: 10000 },
  { name: 'Ritesh Kumar', mail: 'rkumar@gmail.com', balance: 500 },
  { name: 'Subrata Midya', mail: 'smidya@gmail.com', balance: 550000 },
  { name: 'Mitali Hargovind', mail: 'mhargovind@mail.com', balance: 46000 },
  { name: 'Shubham Kumar', mail: 'skumar@mail.com', balance: 350000 },
];

// Seed dummy customers once at startup if DB is empty
async function seedDummyCustomers() {
  const count = await Customer.estimatedDocumentCount();
  if (count === 0) {
    await Customer.insertMany(dummyCustomers);
    console.log('Successfully seeded dummy customers');
  }
}

// Home route of the website
app.get('/', (req, res) => {
  flag = '0';
  newflag = '0';
  res.render('Home');
});

// GET request for customers
app.get('/customers', async (req, res) => {
  flag = '0';
  try {
    const foundItem = await Customer.find({}).lean();
    res.render('customers', { customerList: foundItem, newFlag: newflag });
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).send('Internal Server Error');
  }
});

// POST request for showcustomer
app.post('/showcustomer', async (req, res) => {
  flag = '0';
  newflag = '0';
  const customerId = req.body.button;
  try {
    const foundList = await Customer.findById(customerId).lean();
    if (!foundList) {
      return res.redirect('/customers');
    }
    res.render('customerview', { nameCustomer: foundList });
  } catch (err) {
    console.error('Error fetching customer details:', err);
    res.status(500).send('Internal Server Error');
  }
});

// POST request for transfer
app.post('/transfer', async (req, res) => {
  flag = '0';
  newflag = '0';
  const customerId = req.body.transfer_btn;
  try {
    const [foundList, foundItem] = await Promise.all([
      Customer.findById(customerId, 'name').lean(),
      Customer.find({}, 'name').lean(),
    ]);
    if (!foundList) {
      return res.redirect('/customers');
    }
    res.render('transfer', {
      nameCustomer: foundList,
      listCustomers: foundItem,
    });
  } catch (err) {
    console.error('Error loading transfer page:', err);
    res.status(500).send('Internal Server Error');
  }
});

// POST request for sendmoney
app.post('/sendmoney', async (req, res) => {
  flag = '0';
  const senderId = req.body.send_btn;
  const recipientId = req.body.recipient_name;
  const amount = Number(req.body.amount);

  if (!senderId || !recipientId || senderId === recipientId || !Number.isFinite(amount) || amount <= 0) {
    flag = '1'; // Can't Perform this action. Please choose a valid recipient alert
    return res.redirect('/transactions');
  }

  try {
    const [senderData, recipientData] = await Promise.all([
      Customer.findById(senderId),
      Customer.findById(recipientId),
    ]);

    if (!senderData || !recipientData) {
      flag = '1';
      return res.redirect('/transactions');
    }

    if (senderData.balance < amount) {
      flag = '2'; // Insufficient Fund!! Transaction Failed alert flag
      return res.redirect('/transactions');
    }

    recipientData.balance = Number(recipientData.balance) + amount;
    senderData.balance = Number(senderData.balance) - amount;

    const datetime = String(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
    const transaction = new Transaction({
      senderName: senderData.name,
      receiverName: recipientData.name,
      amount: amount,
      dateTime: datetime,
    });

    await Promise.all([
      recipientData.save(),
      senderData.save(),
      transaction.save(),
    ]);

    flag = '3'; // Transaction Successful alert flag
    res.redirect('/transactions');
  } catch (err) {
    console.error('Error processing transfer:', err);
    res.status(500).send('Internal Server Error');
  }
});

// GET request for transaction
app.get('/transactions', async (req, res) => {
  newflag = '0';
  try {
    const foundItem = await Transaction.find({}).lean();
    res.render('transactions', { transactionAll: foundItem, flag: flag });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).send('Internal Server Error');
  }
});

// GET request for Newuser creation
app.get('/newuser', (req, res) => {
  res.render('newuser');
});

// POST request for Newuser Creation
app.post('/newUser', async (req, res) => {
  newflag = '0';
  try {
    const existingCustomer = await Customer.findOne({ mail: req.body.mail });
    if (existingCustomer) {
      newflag = '2';
      return res.redirect('/customers');
    }

    const customer = new Customer({
      name: req.body.name,
      mail: req.body.mail,
      balance: Number(req.body.balance),
    });

    await customer.save();
    newflag = '1';
    res.redirect('/customers');
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).send('Internal Server Error');
  }
});

// Connect to MongoDB and start server
const port = process.env.PORT || 3000;

async function startServer() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
    await seedDummyCustomers();
    app.listen(port, () => {
      console.log(`Server has started successfully on port ${port}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

startServer();
