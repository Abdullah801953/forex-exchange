import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { mainDB } from '../config/database.js';

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    
    const [users] = await mainDB.promise().query(
      'SELECT * FROM users WHERE email = ?', 
      [email]
    );
    
    if (users.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
   
    const hashedPassword = await bcrypt.hash(password, 10);
    
   
    const [result] = await mainDB.promise().query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );
    
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await mainDB.promise().query(
      'SELECT * FROM users WHERE email = ?', 
      [email]
    );
    
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, users[0].password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: users[0].id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' }
    );
    
    res.json({ token, user: { id: users[0].id, name: users[0].name, email: users[0].email } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export { signup, login };