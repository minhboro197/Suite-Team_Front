export default function Foogle(){
    return <>
    <div className="h-screen flex flex-col">
        <div className="flex justify-between p-5 bg-orange-500">
            <div className="flex items-center">
                <div className="mx-3">
                    About
                </div>
                <div className="mx-3">
                    Store
                </div>
            </div>
            <div className="flex items-center">
                <div className="mx-3">
                    Settings
                </div>
                <div className="mx-3">
                    <i class="fa-solid fa-circle-user"></i>
                </div>
            </div>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center">
            <div className="text-6xl m-5">
                Foogle
            </div>
            <div className="flex p-5 bg-orange-200 border border-orange-300 rounded-full w-100 text-left">
                <i class="fa-solid fa-magnifying-glass text-2xl pr-5"></i>
                <input className="flex-1 bg-orange-200" type="text" placeholder="Search now"/>
            </div>
            <div className="flex">
                <button className="p-3 bg-gray-500 m-3 rounded-lg hover:bg-gray-700">Foogle Search</button>
                <button className="p-3 bg-gray-500 m-3 rounded-lg hover:bg-gray-700">Image Search</button>
            </div>
        </div>

    </div>
    </>
}