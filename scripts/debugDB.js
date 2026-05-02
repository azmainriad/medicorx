const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/medicorx').then(async () => {
  const db = mongoose.connection.db;

  const now = new Date();
  const BST_OFFSET_MS = 6 * 60 * 60 * 1000;
  const localNow = new Date(now.getTime() + BST_OFFSET_MS);
  const fromDate = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), 1) - BST_OFFSET_MS);
  const toDate   = new Date(localNow.getTime() + 18 * 60 * 60 * 1000);

  console.log('Local (BST) now:', localNow.toISOString());
  console.log('From (UTC):     ', fromDate.toISOString());
  console.log('To   (UTC):     ', toDate.toISOString());

  const daily = await db.collection('orders').aggregate([
    { $match: { orderDate: { $gte: fromDate, $lte: toDate } } },
    { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate', timezone: 'Asia/Dhaka' } },
        orders: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
    }},
    { $sort: { _id: 1 } }
  ]).toArray();

  console.log('\nDaily sales with BST grouping:');
  daily.forEach(d => console.log(`  ${d._id}: ${d.orders} orders, ৳${d.revenue}`));

  // Top medicines
  const tops = await db.collection('orderitems').aggregate([
    { $lookup: { from: 'orders', localField: 'orderId', foreignField: '_id', as: 'ord' } },
    { $unwind: '$ord' },
    { $match: { 'ord.orderDate': { $gte: fromDate, $lte: toDate }, 'ord.status': { $ne: 'Cancelled' } } },
    { $group: { _id: '$medicineId', unitsSold: { $sum: '$quantity' }, revenue: { $sum: '$subtotal' } } },
    { $sort: { unitsSold: -1 } },
    { $limit: 5 }
  ]).toArray();

  console.log('\nTop medicines this month:');
  tops.forEach(t => console.log(`  medicineId=${t._id}  units=${t.unitsSold}  rev=৳${t.revenue}`));

  await mongoose.disconnect();
  console.log('\nDone.');
}).catch(e => { console.error(e); process.exit(1); });
