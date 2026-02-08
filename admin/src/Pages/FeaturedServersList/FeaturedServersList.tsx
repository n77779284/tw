import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import SearchBar from "../../Componets/SearchBar/SearchBar";
import useApiPost from "../../Hooks/PostData";
import Nodatafound from "../../Componets/Nodatafound";
import toast from "react-hot-toast";
import Add from "/Images/add.png";

interface ServerItem {
  id: string;
  name: string;
  imageUrl: string;
  inviteCode: string;
}

function FeaturedServersList() {
  const isSidebarOpen = useSelector((state: any) => state.sidebar.isOpen);
  const { data: featuredData, loading, postData: postFeatured } = useApiPost();
  const { data: allData, postData: postAll } = useApiPost();
  const [featuredList, setFeaturedList] = useState<ServerItem[]>([]);
  const [allServers, setAllServers] = useState<ServerItem[]>([]);
  const [selectedServerId, setSelectedServerId] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchFeatured = () => {
    postFeatured("/admin/discord/featured-servers", {});
  };

  const fetchAllServers = () => {
    postAll("/admin/discord/all-servers", {});
  };

  useEffect(() => {
    fetchFeatured();
    fetchAllServers();
  }, []);

  useEffect(() => {
    if (featuredData?.data && Array.isArray(featuredData.data)) {
      setFeaturedList(
        featuredData.data.map((s: any) => ({
          id: s.id,
          name: s.name,
          imageUrl: s.imageUrl || "",
          inviteCode: s.inviteCode || s.invite_code || "",
        }))
      );
    }
  }, [featuredData]);

  useEffect(() => {
    if (allData?.data && Array.isArray(allData.data)) {
      setAllServers(
        allData.data.map((s: any) => ({
          id: s.id,
          name: s.name,
          imageUrl: s.imageUrl || "",
          inviteCode: s.inviteCode || s.invite_code || "",
        }))
      );
    }
  }, [allData]);

  const handleAdd = async () => {
    if (!selectedServerId) {
      toast.error("Please select a server");
      return;
    }
    setActionLoading(true);
    try {
      await postFeatured("/admin/discord/featured-servers/add", {
        server_id: selectedServerId,
      });
      toast.success("Server added to featured");
      setSelectedServerId("");
      fetchFeatured();
      fetchAllServers();
    } catch {
      toast.error("Failed to add");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (serverId: string) => {
    setActionLoading(true);
    try {
      await postFeatured("/admin/discord/featured-servers/remove", {
        server_id: serverId,
      });
      toast.success("Server removed from featured");
      fetchFeatured();
      fetchAllServers();
    } catch {
      toast.error("Failed to remove");
    } finally {
      setActionLoading(false);
    }
  };

  const featuredIds = featuredList.map((s) => s.id);
  const availableToAdd = allServers.filter((s) => !featuredIds.includes(s.id));

  return (
    <div className={`bg-primary ${isSidebarOpen ? "xl:pl-20" : "xl:pl-72"}`}>
      <SearchBar />
      <div className="px-4 pb-10 xl:px-6">
        <div className="flex justify-between border-t border-bordercolortop py-3">
          <h2 className="text-textcolor font-poppins text-xl font-semibold pt-3">
            Featured Servers (Home)
          </h2>
        </div>
        <div className="mb-4 w-full justify-between flex items-center gap-2">
          <div className="flex gap-2 items-center">
            <Link to="/dashboard">
              <h3 className="text-base font-semibold text-textcolor font-poppins">
                Dashboard
              </h3>
            </Link>
            <div className="h-1 w-1 rounded-full bg-bordercolor" />
            <h3 className="text-base text-textcolorsecondary font-poppins">
              Featured Servers
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedServerId}
              onChange={(e) => setSelectedServerId(e.target.value)}
              className="border border-bordercolor rounded-lg px-3 py-2 text-sm text-textcolor bg-inputbgcolor min-w-[200px] font-poppins"
            >
              <option value="">— Select server —</option>
              {availableToAdd.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={actionLoading || !selectedServerId}
              onClick={handleAdd}
              className="flex gap-1.5 py-2 cursor-pointer place-items-center px-4 font-poppins font-medium text-white rounded-md bggradient disabled:opacity-50"
            >
              <img src={Add} className="w-4 h-4" alt="" />
              <span className="md:text-sm text-xs font-poppins text-textcolor cursor-pointer">Add</span>
            </button>
          </div>
        </div>
        <div className="w-full overflow-x-auto rounded-lg border border-bordercolor mt-6">
          <div className="min-w-[600px]">
            <div className="flex bg-headercolortable px-4 py-3 text-left font-medium border-b border-bordercolor sm:pl-8 text-textcolor font-poppins">
              <div className="w-[10%]">#</div>
              <div className="w-[20%] font-poppins text-textcolor">Icon</div>
              <div className="w-[35%] font-poppins text-textcolor">Name</div>
              <div className="w-[25%] font-poppins text-textcolor">Invite</div>
              <div className="w-[10%] font-poppins text-textcolor">Actions</div>
            </div>
            {featuredList.length > 0
              ? featuredList.map((server, index) => (
                  <div
                    key={server.id}
                    className={`flex items-center px-4 py-3 border-b border-bordercolor ${
                      index % 2 === 0
                        ? "bg-primary"
                        : "bg-inputbgcolor dark:bg-primary"
                    } sm:pl-8`}
                  >
                    <div className="w-[10%] text-sm font-poppins text-textcolor">
                      {index + 1}
                    </div>
                    <div className="w-[20%]">
                      {server.imageUrl ? (
                        <img
                          src={server.imageUrl}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm">
                          {server.name.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="w-[35%] text-sm font-poppins text-textcolor">
                      {server.name}
                    </div>
                    <div className="w-[25%] text-sm font-mono font-poppins text-textcolorsecondary">
                      {server.inviteCode}
                    </div>
                    <div className="w-[10%]">
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleRemove(server.id)}
                        className="text-sm font-poppins text-maincolor hover:underline disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              : !loading && (
                  <div className="p-4 h-80 flex justify-center items-center">
                    <Nodatafound />
                  </div>
                )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeaturedServersList;
