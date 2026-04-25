import logo from './logo.svg';
import './App.css';
import { useState } from 'react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const {User, setUser} = useState(null);
  const {formData, setFormData} = useState({
    name: '',
    email: '',
    password: ''
  });
  const {isLogin, setLogin} = useState(true);
  const {message, setMessage} = useState('');
  const {loading, setLoading} = useState(true);
  const {error, setError} = useState('')
  const {token, setToken} = useState(localStorage.getItem('token'))

  const handleChange = (e) =>{
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setMessage('');
    setError('')
  }

  // register

  const handleRegister = async(e) => {
    e.preventDefault();
    setError('');
    setMessage('')

    try{

      const response = await fetch(`${API_URL}`/register,
        {
          method: 'POST',
          headers: {'content-type': 'application/json'},
          body: JSON.stringify(formData)
        }
      )
      const data = await response.json();

      if(response.ok){
        setMessage(data.message)
        setUser(data.User)
        setToken(data.token)
        localStorage.setItem('token', data.token)
      }else{
        setError('', data.error)
        setMessage(data.message)
      }
    }
    catch(err){
      setError('Network error')
      console.log('catch error:', err)
    }
    finally{
      setLoading(false);
    }
  }

  // handle login

  const handleLogin = async(e) =>{
    e.preventDefault();
    setMessage('');

    try{
      const response = await fetch(`${API_URL}`/login,{
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      const data = await response.json();

      if(response.ok){
        setMessage(data.message);
        setToken(data.token)
        localStorage.setItem('token', data.token)
        setUser(data.User)
      }else{
        setMessage(data.message)
      }

    }
    catch(err){
      setMessage(data.message)
      setError(err)

    }
    finally{
      setLoading(false)
    }

    // get user profile

    const getProfile = async() =>{
      try{
        const response = await fetch(`${API_URL}`/profile,{
          method: 'GET',
          headers:{
            'Autherization': `Bearer ${token}`
          }
        })

        const data = await response.json();
        if(response.ok){
          setUser(data.User);
          setMessage(data.message)
        }else{
          setMessage(data.message)
        }
      }
      catch(err){
        setError(err)
        setMessage(data.message)
      }
      finally{
        setLoading(false)
      }
    }

    //Log Out

    const handleLogout = async() =>{
      setUser(null);
      setToken(null)
      localStorage.removeItem('token')
      setMessage('Logged Out')
    }

  }


  return (
    <div className="App">
      {!User ? (
        <>
        <h1>Welcome! Please {isLogin ? 'login' : 'register'} to continue</h1>
        <form onSubmit={isLogin ? handleLogin: handleRegister}>
          {!isLogin && (
            <div>
              <label htmlFor='full name'>FUll name</label>
              <input
              id='name'
              type='text'
              value={formData.name}
              onChange={handleChange}
              placeholder='Please enter your full name'
              required={!isLogin}>
              </input>
            </div>
            
          )}
          <div>
          <label htmlFor='email'>Email Address</label>
          <input
          id='email'
          type='email'
          value={formData.email}
          onChange={handleChange}
          placeholder='Please enter your email address'
          required>
          </input>
          </div>

          <div>
            <label htmlFor='password'>Password</label>
            <input
            id='password'
            type='password'
            value={formData.password}
            onChange={handleChange}
            placeholder='Please enter your password'
            required>
            </input>
          </div>
          <button
          type='submit'
          disabled={loading}>
            {loading ? 'loading...': isLogin ? 'Login': 'Register'}

          </button>
          
        </form>
        </>
        ):(
        <>
        <h2>Welcome back {User.name}</h2>
        <div>
          <p><strong>Name:</strong>{User.name}</p>
          <p><strong>Email:</strong>{User.email}</p>
          <p><strong>Password:</strong>{User.password}</p>
        </div>
        <div>
          <button onClick={handleLogout}>
            Logout
          </button>
          <button onClick={getProfile}>
            User profile
          </button>
        </div>
        </>
      )}     
    </div>
  );
}

export default App;
