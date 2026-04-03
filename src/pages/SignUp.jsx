import { useState } from "react";
import { signup } from "../services/api";
import { useNavigate } from "react-router-dom"

export default function SignUp(){
    const [form, setForm] = useState({name: "", email: "", password: ""});
    const navigate = useNavigate();

    const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value});

    const handleSubmit = async (e) => {
        e.preventDefault();
        try{
            await signup(form);
            navigate("/signup");
        } catch (err) {
            alert("Sign Up failed!");
        }
    }

    return (
        <>
            <div className="w-full flex items-center justify-center h-screen">
                <form onSubmit={handleSubmit} className="flex flex-col p-6 rounded-xl shadow-md  space-y-4">
                    <h2 className="text-xl font-bold text-center" >Sign Up</h2>
                    <input className="border px-3 py-2 rounded" type="text" name="name" placeholder="Name" onChange={handleChange}/>
                    <input className="border px-3 py-2 rounded" type="text" name="email" placeholder="Email" onChange={handleChange}/>
                    <input className="border px-3 py-2 rounded" type="text" name="password" placeholder="Passord" onChange={handleChange}/>
                    <button type="submit" className="w-full">Submit</button>                
                </form>
            </div>
        </>
    )
}