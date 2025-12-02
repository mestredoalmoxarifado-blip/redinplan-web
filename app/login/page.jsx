'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const USERS_KEY = 'rp_users';
const CURRENT_KEY = 'rp_current';

function loadUsers(){ return JSON.parse(localStorage.getItem(USERS_KEY)||'{}'); }
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

export default function Login(){
  const router = useRouter();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(()=> {
    const u = loadUsers();
    if(Object.keys(u).length===0){
      u['demo'] = { password: 'demo123' };
      saveUsers(u);
    }
  },[]);

  function handleLogin(e){
    e.preventDefault();
    const u = loadUsers();
    if(u[user] && u[user].password === pass){
      localStorage.setItem(CURRENT_KEY, user);
      router.push('/dashboard');
    } else {
      setMsg('Usuário/senha inválidos. Use demo/demo123 ou cadastre-se.');
    }
  }
  function handleRegister(e){
    e.preventDefault();
    if(!user||!pass){ setMsg('Preencha ambos'); return; }
    const u = loadUsers();
    u[user] = { password: pass };
    saveUsers(u);
    setMsg('Cadastrado. Faça login.');
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <img src="/img/logo.png" alt="Redinplan" className="auth-logo" />
        <h2>Redinplan</h2>
        <p className="muted">Controle sua situação financeira</p>
        <form className="auth-form" onSubmit={handleLogin}>
          <label>Usuário
            <input value={user} onChange={(e)=>setUser(e.target.value)} />
          </label>
          <label>Senha
            <input type="password" value={pass} onChange={(e)=>setPass(e.target.value)} />
          </label>
          <div style={{display:'flex',gap:8,justifyContent:'center',marginTop:8}}>
            <button className="btn">Entrar</button>
            <button type="button" onClick={handleRegister} className="btn outline">Cadastrar</button>
          </div>
        </form>
        <p className="msg">{msg}</p>
      </div>
    </div>
  )
}
