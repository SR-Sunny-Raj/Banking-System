require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const _ = require('lodash');
const app = express();

let flag = '0';
let newflag = '0';


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('MONGODB_URI is not defined in environment variables.');
  process.exit(1);
}

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', function () {
  // we're connected!
});

// Customer Schema
const customerSchema = new mongoose.Schema({
  name: String,
  mail: String,
  balance: Number,
});

// Transaction Schema
const transactionSchema = new mongoose.Schema({
  senderName: String,
  receiverName: String,
  amount: Number,
  dateTime: String,
});

// Transaction model
const Transaction = mongoose.model('Transaction', transactionSchema);

// Customer Model
const Customer = mongoose.model('Customer', customerSchema);

// Dummy Customers
const customer1 = new Customer({
  name: 'Sunny Raj',
  mail: 'sraj1333.sr@gmail.com',
  balance: 80000,
});
const customer2 = new Customer({
  name: 'Sudipto Ghosh',
  mail: 'sghosh@mail.com',
  balance: 90000,
});
const customer3 = new Customer({
  name: 'Sunny Soni',
  mail: 'ssoni@mail.com',
  balance: 70000,
});
const customer4 = new Customer({
  name: 'Sanket Prakher',
  mail: 'sprakher@mail.com',
  balance: 60000,
});
const customer5 = new Customer({
  name: 'Vidit Vaibhav',
  mail: 'vvaibhavn@mail.com',
  balance: 40000,
});
const customer6 = new Customer({
  name: 'Simran Parveen',
  mail: 'sparveen@mail.com',
  balance: 10000,
});
const customer7 = new Customer({
  name: 'Ritesh Kumar',
  mail: 'rkumar@gmail.com',
  balance: 500,
});
const customer8 = new Customer({
  name: 'Subrata Midya',
  mail: 'smidya@gmail.com',
  balance: 550000,
});
const customer9 = new Customer({
  name: 'Mitali Hargovind',
  mail: 'mhargovind@mail.com',
  balance: 46000,
});
const customer10 = new Customer({
  name: 'Shubham Kumar',
  mail: 'skumar@mail.com',
  balance: 350000,
});

// Array of DummyCustomers
const dummyCustomers = [
  customer1,
  customer2,
  customer3,
  customer4,
  customer5,
  customer6,
  customer7,
  customer8,
  customer9,
  customer10,
];

// Home route of the website
app.get('/', (req, res) => {
  flag = '0';
  newflag = '0';
  Customer.find({}, function (err, foundItem) {
    if (foundItem.length === 0) {
      Customer.insertMany(dummyCustomers, function (err) {
        if (err) {
          console.log(err);
        } else {
          console.log('Succesfully Saved');
        }
      });
    }
  });
  res.render('Home');
});

// GET request for customers
app.get('/customers', (req, res) => {
  flag = '0';
  Customer.find({}, function (err, foundItem) {
      res.render('customers', { customerList: foundItem,newFlag: newflag });
  })
});

// POST request for showcustomer
app.post('/showcustomer', (req, res) => {
  flag = '0';
  newflag = '0'
  const customerId = req.body.button;
  Customer.findOne({ _id: customerId }, (err, foundList) => {
    res.render('customerview', { nameCustomer: foundList });
  });
});

// POST request for transfer
app.post('/transfer', (req, res) => {
  flag = '0';
  newflag = '0';
  const customerId = req.body.transfer_btn;
  Customer.findOne({ _id: customerId }, (err, foundList) => {
    Customer.find({}, (err, foundItem) => {
      res.render('transfer', {
        nameCustomer: foundList,
        listCustomers: foundItem,
      });
    });
  });
});

// POST request for sendmoney
app.post('/sendmoney', (req, res) => {
  flag = '0';
  const senderId = req.body.send_btn;
  const recipientId = req.body.recipient_name;
  const amount = req.body.amount;
  if (senderId === recipientId) {
    flag = '1'; // Can't Perform this action. Please choose a valid recipient alert
    if (!err) {
      res.redirect('/transactions');
    }
  } else {
    Customer.findOne({ _id: senderId }, (err, senderData) => {
      if (senderData.balance < amount) {
        flag = '2'; //Insufficient Fund!! Transaction Failed alert flag
        if (!err) {
          res.redirect('/transactions');
        }
      } else {
        Customer.findOne({ _id: recipientId }, (err, recipientData) => {
          recipientData.balance =
            Number(recipientData.balance) + Number(amount);
          senderData.balance = Number(senderData.balance) - Number(amount);
          recipientData.save();
          senderData.save();
          var datetime = String(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
          const transaction = new Transaction({
            senderName: senderData.name,
            receiverName: recipientData.name,
            amount: amount,
            dateTime: datetime,
          });
          flag = '3'; //Transaction Successful alert flag
          transaction.save((err) => {
            if (!err) {
              res.redirect('/transactions');
            }
          });
        });
      }
    });
  }
});

// GET request for transaction
app.get('/transactions', (req, res) => {
  newflag = '0';
  Transaction.find({}, (err, foundItem) => {
    res.render('transactions', { transactionAll: foundItem, flag: flag });
  });
});

// GET request for Newuser creation
app.get('/newuser', (req, res) => {
  res.render('newuser');
});

// POST request for Newuser Creation
app.post('/newUser', (req, res) => {
  newflag = '0';
  Customer.find({}, (err, foundItem) => {
    foundItem.forEach(function f(element) {
      if (element.mail === req.body.mail) {
        newflag = '2';
  res.redirect('/customers');
      }
    });
    if (newflag != '2' && newflag === '0') {
          newflag = '1';
        const customer = new Customer({
          name: req.body.name,
          mail: req.body.mail,
          balance: req.body.balance
        });
      customer.save((err) => {
        if (!err) {
          res.redirect('/customers');
        }
      });
    }
  });
});

// Ports
let port = process.env.PORT;
if (port == null || port == '') {
  port = 3000;
}
app.listen(port, () => {
  console.log('Server has started succesfully');
});
