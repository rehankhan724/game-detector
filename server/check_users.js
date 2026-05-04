const db = require('./config/db');

db.query('SELECT id, name, email FROM users ORDER BY id').then(result => {
  console.log('All users in database:');
  result.rows.forEach(user => {
    console.log(`ID: ${user.id}, Name: ${user.name}, Email: ${user.email}`);
  });
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
