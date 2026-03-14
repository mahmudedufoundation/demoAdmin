const bcrypt = require('bcryptjs');
const password = 'mufasil@321';
bcrypt.hash(password, 10).then(hash => {
  console.log(hash);
});
