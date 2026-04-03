const Cat = () =>{
    return <div className="border-2 border-green-200 p-2">
        Cat
    </div>
}

const Dog = () =>{
    return <div className="border-2 border-red-200 p-2">
        Cat
    </div>
}

export default function FlexPractice(){
    return<>
    <div className="flex justify-center h-74 m-5 border-2 border-green-500 p-2">
        <Cat></Cat>
        <Cat></Cat>
        <Cat></Cat>
    </div>

    <div className="flex justify-between h-74 m-5 border-2 border-green-500 p-2">
        <Cat></Cat>
        <Cat></Cat>
        <Cat></Cat>
    </div>

    <div className="flex justify-center items-center h-74 m-5 border-2 border-green-500 p-2">
        <Cat></Cat>
        <Cat></Cat>
        <Cat></Cat>
    </div>

    <div className="flex justify-center items-end h-74 m-5 border-2 border-green-500 p-2">
        <Cat></Cat>
        <Cat></Cat>
        <Cat></Cat>
    </div>

    <div className="flex justify-center items-center h-74 m-5 border-2 border-red-500 p-2">
        <Dog></Dog>
        <Dog></Dog>
        <Dog></Dog>
    </div>

    <div className="flex flex-col justify-between items-center h-74 m-5 border-2 border-red-500 p-2">
        <Dog></Dog>
        <Dog></Dog>
        <Dog></Dog>
    </div>

    <div className="flex flex-col justify-end items-center h-74 m-5 border-2 border-red-500 p-2">
        <Dog></Dog>
        <Dog></Dog>
        <Dog></Dog>
    </div>

    <div className="flex flex-col justify-around items-end h-74 m-5 border-2 border-red-500 p-2">
        <Dog></Dog>
        <Dog></Dog>
        <Dog></Dog>
    </div>
    <div className="flex justify-around items-center p-5 m-5">
        <div>
            <h1>somthing1</h1>
            <h1>somthing1</h1>
            <h1>somthing2</h1>
        </div>

        <div>
            <h1>somthing1</h1>
            <h1>somthing1</h1>
            <h1>somthing2</h1>
        </div>

        <div>
            <h1>somthing1</h1>
            <h1>somthing1</h1>
            <h1>somthing2</h1>
        </div>
    </div>
    </>
}