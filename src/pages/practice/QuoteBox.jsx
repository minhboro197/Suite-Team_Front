export default function QuoteBox(){
    return <>
        <div className="flex flex-col items-center">
            <div className="flex flex-col">
                <div className="bg-red-500 p-10 rounded-t-md">
                    One of the most
                </div>
                <div className="bg-gray-500 p-5 rounded-b-md">
                    kenthompson
                </div>
            </div>

            <div className="flex">
                <div className="bg-blue-500 p-5 rounded-l-md">
                    admiral
                </div>
                <div className="bg-white border p-5 rounded-r-full">
                    A Ship
                </div>
            </div>

            <div className="flex flex-col">
                <div className="bg-red-500 w-200 p-5 rounded-t-lg rounded-br-lg">
                    if you optimize
                </div>
                <div className="bg-rose-100 w-100 p-5 rounded-b-lg">
                    donalKnuth
                </div>

            </div>
        </div>
    </>
}