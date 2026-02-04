import { Calculator, Trash2 } from "lucide-react"
function Header({ clearchat}) {
    return (
        <header className="bg-indigo-600 text-white p-3 md:p-4 shadow-md flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
                <div className="bg-white/20 p-1.5 md:p-2 rounded-lg">
                    <Calculator className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <h1 className="text-lg md:text-xl font-bold tracking-tight">
                    MathGenius Bot
                </h1>
            </div>
            <button
                onClick={clearchat}
                className="text-indigo-100 hover:text-white p-2 hover:bg-indigo-500 rounded-full transition-colors"
            >
                <Trash2 className="w-5 h-5" />
            </button>
        </header>
    )
}

export default Header;