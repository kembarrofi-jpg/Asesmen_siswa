
const bcrypt = require('bcrypt');

async function buatPassword() {
    const password = '123456';
    const hash = await bcrypt.hash(password, 10);

    console.log('Password:', password);
    console.log('Hash:', hash);
}

buatPassword();
