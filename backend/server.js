const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 500;
const JWT_SECRETE = 'secrete key'

app.use(express.json());
app.use(cors());

mongoose.connect('mongo-link')
.then( () =>{ console.log("mongoDB connection successfull")})
.catch(error => {console.log(error)})

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email:{type: String, required: true, unique: true},
    password:{type: String, required: true, }
})

const User = mongoose.model('User', userSchema);

app.post('/app/register', async (req, res) =>{
    try{
        const {name, email, password} = req.body;

        if(!name || !email || !password){
            return res.status(400).json({message: "All fields are required"})
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            res.status(400).json({message: 'User already exist'})
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashPassword
        })

        const token = jwt.sign(
            {userID: user._id, email: user.email},
            JWT_SECRETE,
            {expiresIn: '24H'}
        )

        res.status(201).json({
            message: 'Registration successfull',
            token,
            user: {id: user._id, name: user.name, email: user.email}
        })

        
    }
    catch{ error => {
        res.status(500).json({message: 'server error', error})
    }}
    

})

app.post('/app/login', async (req, res) =>{
    try{
        const {email, password} = req.body

        if(!email || !password){
            res.status(400).json({message:'All fiels are required'})
        }

        const user = await User.findOne({email})

        if(!user){
            res.status(400).json({
                message:'invalid creadintional'
            })
        }

        const ispasswordValid = await bcrypt.compare(password, user.password)

        if(!ispasswordValid){
            res.status(400).json({
                message: 'invalid passpord'
            })
        }

        const token = jwt.sign(
            JWT_SECRETE,
            {userID: user._id, email: user.email},
            {expiresIn: '24h'}
        )

        res.json({
            message: 'Login successfull',
            token,
            user: {userID: user._id, name: user.name,email: user.email}
        })

    }
    catch{(error) =>{
        res.status(500).json({
            message: 'server error', error
        })
    }

    }
})

app.get('/app/profile', async(req,res) =>{
    try{
        const user = await User.findById(req.user.userID).select('-password');

        if(!user){
            res.status(400).json({
                message:'User not found'
            })
        }
        res.json({user})
    }
    catch{ (error) => {
        res.status(500).json({
            message: 'server error', error
        })
    }

    }
})

app.listen(PORT, () =>{
    console.log("Server is running on port: ", `${PORT}`)
})