import NavigationSideBar from "@/components/navigation/navigation-sidebar";

interface MainLayputProps {
  children: React.ReactNode;
}

const MainLayput: React.FC<MainLayputProps> = ({ children }) => {
  return (
    <div className="h-full flex">
      <aside
        className="h-full w-0 min-w-0 overflow-hidden shrink-0 md:w-[72px] md:min-w-[72px] md:overflow-visible z-30 flex flex-col fixed left-0 top-0 bottom-0 bg-[#E3E5E8] dark:bg-[#1E1F22]"
        aria-label="Навигация по серверам"
      >
        <NavigationSideBar />
      </aside>
      <div className="flex-1 min-w-0 h-full pl-0 md:pl-[72px]">
        {children}
      </div>
    </div>
  );
};

export default MainLayput;
