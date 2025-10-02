import React,{useState} from 'react';
import {FiEye,FiEyeOff} from 'react-icons/fi';
import {useNavigate} from 'react-router-dom';
import {GoogleLogin} from '@react-oauth/google'; 

const Admin_auth=()=>{
    const navigate=useNavigate();
    const[isregister,setisregister]=useState(false);
    const[formData,setFormData]=useState({email:'',password:'',name:'', phone:'', otp:''});
    const [showPassword,setShowPassword] = useState(false);
    const[loading,setLoading]=useState(false);
    const[message,setMessage]=useState('');

    const toggleMode =()=>{
        setisregister(prev=>!prev);
        setFormData({email:'',password:'',name:'',phone:'', otp:''});
        setMessage('');
    };

    const handleToggle=()=>{
        setShowPassword(prev =>!prev);
    }

    const handleChange=e=>{
        setFormData({...formData,[e.target.name]:e.target.value});
    };

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try{
            let url;
            if (isregister) {
                url='/api/registration/admin/register';
            }else{
                url='/api/login/admin';
            }

            let requestData;
            if (isregister) {
                let phoneNumber = formData.phone;
                if (phoneNumber && !phoneNumber.startsWith('+')) {
                    phoneNumber = '+91' + phoneNumber;
                }
                requestData = { name: formData.name, email: formData.email, password: formData.password, phone_number: phoneNumber };
            } else {
                requestData = { email: formData.email, password: formData.password };
            }
            const API_BASE=import.meta.env.VITE_API_URL;
            const response=await fetch(API_BASE+url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(requestData)});
            const data=await response.json();
            
            if(response.ok){
                if(!isregister && data.token){
                    const admin = data.admin;
                    localStorage.setItem('token',data.token);
                    localStorage.setItem('user',JSON.stringify(admin));
                    if (admin.role === 'superadmin') {
                        return navigate('/super-admin');
                    }
                }
                navigate('/admin_dashboard');
            }else{
                if(data.useGoogleSignIn){
                    setMessage('This account was created with Google. Please use Google Sign-In instead.');
                }else{
                    setMessage(data.message);
                }
            }    
        }catch(error){
            setMessage('Network error.Please try again.');
        }
    };

    return(
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col justify-center py-4 sm:py-8 lg:py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mb-4">
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {isregister ? 'Create Your Account':'Welcome to Login Page'}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-6">
            {isregister ? 'Join our community and start your journey':'Sign in to continue to your account'}
          </p>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/80 backdrop-blur-sm py-6 sm:py-8 px-4 sm:px-6 lg:px-8 shadow-xl rounded-2xl border border-white/20">
          {message && (
            <div className={`mb-6 p-4 rounded-xl text-center text-sm font-medium ${
              message.includes('successfully') || message.includes('OTP sent')?'bg-green-50 text-green-700 border border-green-200' 
                :'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message}
            </div>
          )}
        
        {isregister ? (
            <form onSubmit={handleSubmit} className="space-y-5"> 
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label> 
                    <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required/>
                </div>
                
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required/>
                </div>
                
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                    <div className='relative'>
                        <input type={showPassword ? 'text':'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Create a strong password (min 8 characters)" className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required minLength={8}/>
                        <button type="button" onClick={handleToggle} className="absolute top-1/2 right-4 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200">
                            {showPassword ? <FiEye size={20} />:<FiEyeOff size={20}/>}
                        </button>
                    </div>  
                </div>
                
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>  
                    <input type='tel' id='phone' name='phone' value={formData.phone} onChange={handleChange} placeholder="e.g., +91 XXXXXXXXXX" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required/>
                </div>
                
                <button type='submit' disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl">
                    {loading ? (
                        <div className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating Account...
                        </div>
                    ):'Create Account'}
                </button>
            </form>
        ):(
            <div>
                
                
                    <form onSubmit={handleSubmit} className="space-y-5"> 
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required/>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                            <div className='relative'>
                                <input type={showPassword ? 'text':'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm" required />
                                <button type="button" onClick={handleToggle} className="absolute top-1/2 right-4 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200">
                                    {showPassword ? <FiEye size={20}/>:<FiEyeOff size={20}/>}
                                </button>
                            </div>    
                        </div>
                        
                        <button type='submit' disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl">
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing In...
                                </div>
                            ):'Sign In'}
                        </button>
                    </form>                
            </div>
        )}

        <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">{isregister ? 'Already have an account?' : "Don't have an account yet?"} 
                <button onClick={toggleMode} className="ml-2 font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-200">{isregister ? 'Sign In':'Create Account'}</button>
            </p>
        </div>

        {!isregister && (
            <>
                    <div className='mt-8'>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
                            </div>
                        </div>
                            
                        <div className="mt-6 flex justify-center">
                            <GoogleLogin onSuccess={async (credentialResponse) => {
                                try {
                                        const API_BASE=import.meta.env.VITE_API_URL;
                                        const response=await fetch(`${API_BASE}/api/admin/login/google-login`,{method:'POST',headers:{'Content-Type':'application/json'},body: JSON.stringify({ credential: credentialResponse.credential}),});
                                        const data = await response.json();
                                            
                                        if(response.ok && data.token){
                                            localStorage.setItem('token', data.token);
                                            localStorage.setItem('user', JSON.stringify(data.user));
                                            navigate('/admin_dashboard');
                                            }else{
                                                setMessage(data.message || 'Google login failed.');
                                            }
                                        }catch(error) {
                                            setMessage('Network error. Please try again.');
                                        }
                                    }}
                                    onError={()=>{setMessage('Google login failed.');}}
                                    theme="outline"
                                    use_fedcm_for_prompt={true}
                                    size="large"
                                />
                            </div>
                        </div>
                    </>
        )}
            </div>
        </div>
    </div>
    )
};

export default Admin_auth;