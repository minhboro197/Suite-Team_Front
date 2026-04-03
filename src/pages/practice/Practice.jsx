const Title = () => {
    return <div>
        Hello Yo
    </div>
}

const Description = () => {
    return <div>
        Some description
    </div>
}

const Message = (props) => {
    const {text, color} = props;
    console.log(props)
}

const MyComponent = (props) => {
    const {children} = props;
    console.log(children);
}
const Buttons = () => {
    //justtify, justify-end, justify-center, justtify-between, justify-around to change x position of item
    // items-start, items-center, items-end to change y position of item
    return <div className="flex justify-between">
        <button className="text-green-500 border-2 border-green-500 py-2 px-8 m-4 rounded-lg">
            first
        </button>
        <button className="text-white text-lg rounded-lg bg-sky-400 py-2 px-15 m-4 rounded-lg hover:text-base">
            second
        </button>
        <button className="text-purple-500 bg-violet-100 rounded py-2 px-8 m-4 rounded-full">
            third
        </button>
        <button className="text-white bg-cyan-700 p-10 rounded-lg hover:bg-cyan-500">
            four
        </button>
        <Fancybutton large={false} >Fancy button</Fancybutton>
        <Fancybutton large={true} >Fancy button 2</Fancybutton>
    </div>
}

const Fancybutton = (props) => {
    const {children, large} = props
    console.log(large);
    const largeStyle = large ? "text-3xl" : "text-base";
    return <button className={`bg-green-500 py-3 px-10 mx-4 rounded-md ${largeStyle}`}>
        {children}
    </button>
}

export default function Practice(){
    return <>
        <div>
            <Title/>
            <Description/>
            <Message text="Naiyou" color="red"/>
            <MyComponent>Children text</MyComponent>
            <div className="text-lg text-green-500 bg-red-400 rounded-lg">Some text size test</div>
            <div className="text-xl border-2 border-cyan-400 rounded-lg">Some text size test</div>
            <div className="text-xl border-x-2 border-black">Border test</div>
            <div className="border-2 border-red-900 bg-red-900 rounded-lg p-2 my-4">
                Button 1
            </div>

        </div>
        <Buttons/>
    </>
}