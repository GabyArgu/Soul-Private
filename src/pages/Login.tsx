import React from 'react';
import LoginForm from '@/components/auth/LoginForm';
import loginBg from '@/assets/login-bg.png';
import logo from '@/assets/logo2.svg';

const Login: React.FC = () => {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#CFE9EB] p-4">
      <div className="flex h-full max-h-[600px] w-full max-w-[1000px] overflow-hidden rounded-4xl bg-white shadow-2xl">
        
        <div 
          className="hidden md:flex justify-center items-center md:w-1/2 bg-cover bg-center"
          style={{ backgroundImage: `url(${loginBg})` }} 
        >
          <img src={logo} alt="" className="w-full" />
        </div>

        <div className="w-full p-8 md:w-1/2 md:p-12 lg:p-16 flex flex-col justify-center relative">
          <h1 className="mb-8 text-4xl font-extrabold text-[#A6DEE4] text-center">
            Login
          </h1>

          <LoginForm />
          
          <div className="absolute bottom-4 right-4 flex space-x-3">
            <div className="h-4 w-4 rounded-full bg-warning"></div>
            <div className="h-4 w-4 rounded-full bg-warning"></div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Login;