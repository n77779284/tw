import { ChatHeader } from "@/components/chat/chat-header";

const HomePage = async () => {
  return (
    <div className="bg-white dark:bg-[#313338] flex flex-col h-full">
      <ChatHeader name="General Chat" type="channel" />
      <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm p-4">
        Выберите сервер в боковой панели или используйте ссылку-приглашение
      </div>
    </div>
  );
};

export default HomePage;
