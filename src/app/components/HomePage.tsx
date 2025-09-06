import Sidebar from "./Sidebar";
import CardPrinting from "./Tools/CardPrinting";

const HomePage = () => {
    return (
        <div className="w-full min-h-screen bg-slate-100 flex justify-start items-start">
            <Sidebar />
            <CardPrinting />
        </div>
    );
}

export default HomePage;