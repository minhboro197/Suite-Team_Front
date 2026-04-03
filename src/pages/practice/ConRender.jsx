import { useState } from "react"
const Widge1 = () => {
    const [showIcon, setShowIcon] = useState(false);

    return <>
        <div className="flex flex-col items-center p-3 bg-green-300 w-50 rounded-lg m-5">
            
            {showIcon ? <i class="fa-solid fa-face-smile text-4xl m-5"></i> : null}
            
            <button onClick={()=>{setShowIcon(!showIcon);}} className="p-5 rounded-full bg-red-500 w-full">Click me</button>
        </div>
    </>
    //toggle button
}

export default function ConRender(){
    return <>
    <div className="flex flex-col items-center">
        <Widge1></Widge1>
    </div>
    </>
}