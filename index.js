const express=require('express');
const app=express();
app.use(express.json());
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).send({status:'400',message:'Invalid JSON', error: err.message});
  }
  next(err);
});
const mongoose=require('mongoose');
const {generatetoken,verifytoken}=require('./middleware/jwttoken');
const User=require('./model/user');

app.post('/signup',(req,res)=>{
  const {name,email,password}=req.body;
  const newUser=new User({
    name,
    email,
    password
  });

  newUser.save()
    .then(()=>{
      res.send({status:'200',message:'data saved successfully'});
    })
    .catch((error)=>{
      res.status(500).send({status:'500',message:'internal server error', error: error.message});
    });
});

app.post('/login',async (req,res)=>{
  try {
    console.log('=== LOGIN REQUEST ===');
    console.log('Body:', req.body);
    const {email,password}=req.body;
    
    console.log('Searching for user with email:', email);
    const result=await User.findOne({email});
    console.log('User found:', result);
    
    if(!result){
      console.log('No user found');
      return res.status(401).send('Invalid email or password');
    }
    
    console.log('Comparing passwords:', {sent: password, stored: result.password});
    if(result.password !== password){
      console.log('Password mismatch');
      return res.status(401).send('Invalid email or password');
    }

    const payload={
      email:result.email
    };
    const token=generatetoken(payload);
    console.log('Token generated:', token);
    res.status(200).send({token});
  } catch(error){
    console.error('Login error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).send({status:'500',message:'internal server error', error: error.message});
  }
});



app.get('/get-data',verifytoken,async (req,res)=>{
  try{
    const data=await User.find();
    res.status(200).send(data);
  } catch(error){
    console.error('Error fetching data:', error.message);
    res.status(500).send({status:'500',message:'internal server error', error: error.message});
  }
});

const PORT = process.env.PORT || 3000;

mongoose.connect('mongodb://localhost:27017/myapp')
  .then(() => {
    console.log('connected successfully');
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} already in use. Stop the existing process or set PORT to a free port.`);
      } else {
        console.error('Server error:', error);
      }
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });