const jwt=require('jsonwebtoken');

function verifytoken(req,res,next){
  let authHeader = req.headers.authorization || req.headers.Authorization;
  console.log('verifytoken called, authHeader:', authHeader);

  if(!authHeader){
    return res.status(401).send('access denied');
  }

  const token = authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : authHeader;

  if(!token){
    return res.status(401).send('access denied');
  }

  try {
    const decoded=jwt.verify(token,"1234");
    req.user=decoded;
    next();
  } catch(error) {
    console.error('JWT verify failed:', error.message);
    return res.status(401).send('Invalid token');
  }
}

function generatetoken(payload){
  const token=jwt.sign(payload,"1234");
  return token;
}

module.exports={generatetoken,verifytoken};