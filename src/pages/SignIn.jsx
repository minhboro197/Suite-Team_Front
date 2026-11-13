import { useState } from "react";
import { signin } from "../services/api";
import { useNavigate } from "react-router-dom"

export default function SignIn(){
    const [form, setForm] = useState({email: "", password: ""});
    const navigate = useNavigate();

    const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value});

    const handleSubmit = async (e) => {
        e.preventDefault();
        try{
            const response = await signin(form);
            localStorage.setItem('atk', response.data)
            localStorage.setItem('email',form.email)
            navigate("/kanban");
        } catch (err) {
            alert("Sign In failed!");
        }
    }

    return (
        <>
            <div className="w-full flex items-center justify-center h-screen">
                <form onSubmit={handleSubmit} className="flex flex-col p-6 rounded-xl shadow-md  space-y-4">
                    <h2 className="text-xl font-bold text-center" >Sign In</h2>
                    <input className="border px-3 py-2 rounded" type="text" name="email" placeholder="Email" onChange={handleChange}/>
                    <input className="border px-3 py-2 rounded" type="text" name="password" placeholder="Passord" onChange={handleChange}/>
                    <button type="submit" className="w-full">Submit</button>                
                </form>
            </div>
        </>
    )
}