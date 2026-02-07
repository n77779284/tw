// PaginationComponents.tsx
import React, { useEffect, useRef, useState } from 'react';
import Arrow from '/Images/Showing_Arrow.png';
import { useAppSelector, useAppDispatch } from '../Hooks/Hooks';
import { setPaginationValues } from '../Appstore/Slice/PaginationValues';

interface PaginationProps {
    paginationKey: string;
    onPaginationChange?: () => void;
}

const PaginationComponents: React.FC<PaginationProps> = ({ paginationKey, onPaginationChange }) => {
    const dispatch = useAppDispatch();
    const pagination = useAppSelector((state) => state.PaginationValues[paginationKey]) || {
        current_page: 1,
        records_per_page: 10,
        total_pages: 1,
        total_records: 0,
    };

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const options = ["10", "25", "50", "100"];

    const { current_page, records_per_page, total_pages, total_records } = pagination;


    console.log("total_pagestotal_pages@@@" ,total_pages)

    const handleSelect = (value: string) => {
        const newLimit = parseInt(value, 10);
        setIsDropdownOpen(false);
        dispatch(setPaginationValues({
            key: paginationKey,
            data: {
                ...pagination,
                current_page: 1,
                records_per_page: newLimit,
            },
        }));
        onPaginationChange?.();
    };

    const goToPage = (page: number) => {
        if (page < 1 || page > total_pages) return;
        dispatch(setPaginationValues({
            key: paginationKey,
            data: {
                ...pagination,
                current_page: page,
            },
        }));
        onPaginationChange?.();
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    const getPageNumbers = () => {
    const totalNumbers = 5; // max buttons to show
    const totalBlocks = totalNumbers + 2; // adding "prev" & "next" slots

    if (total_pages > totalBlocks) {
        const startPage = Math.max(2, current_page - 2);
        const endPage = Math.min(total_pages - 1, current_page + 2);
        let pages: (number | string)[] = [];

        pages.push(1); // always show first page

        if (startPage > 2) {
            pages.push("..."); // left ellipsis
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        if (endPage < total_pages - 1) {
            pages.push("..."); // right ellipsis
        }

        pages.push(total_pages); // always show last page
        return pages;
    }

    return [...Array(total_pages)].map((_, i) => i + 1);
};


    return (
          <div className="flex justify-between w-[600px]   md:w-full  px-2  md:px-10 py-6  bg-primary">
            {/* Dropdown */}
            <div className="relative flex gap-2 items-center" ref={dropdownRef}>
                <div
                    className="border border-[#9C9C9C] bg-[#edeff166] dark:border-[#1F1F1F] bg-primary rounded-xl flex gap-2 items-center px-3 py-1 cursor-pointer"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                    <p className="text-textcolor  font-poppins">{records_per_page}</p>
                    <img src={Arrow} className="w-4 h-4" alt="Dropdown Arrow" />
                </div>

                {isDropdownOpen && (
                    <div className="absolute left-0 z-50 mb-2 border  bg-primary border-bordercolor rounded-lg shadow-lg bottom-full w-max">
                        {options.map((option) => (
                            <p
                                key={option}
                                className="px-4 py-2 text-sm cursor-pointer text-textcolor hover:bg-gray-100"
                                onClick={() => handleSelect(option)}
                            >
                                {option}
                            </p>
                        ))}
                    </div>
                )}

                <p className="text-[#333333] font-poppins text-sm dark:text-gray-600">
                    Showing <span className="font-semibold  text-textcolor text-sm">
                        {total_records}
                    </span> results
                </p>
            </div>

            {/* Pagination Controls */}
           <div className="flex items-center gap-1">
    <button
        className={`text-textcolor text-sm font-poppins px-3 py-1 rounded-full transition-all duration-200 
        ${current_page === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"}`}
        onClick={() => goToPage(current_page - 1)}
        disabled={current_page === 1}
    >
        Previous
    </button>

    {getPageNumbers().map((page, idx) => {
        if (page === "...") {
            return <span key={idx} className="px-2 text-textcolor">...</span>;
        }
        return (
            <button
                key={page}
                className={`text-sm font-poppins px-3 py-1 cursor-pointer rounded-full transition-all duration-200 
                ${current_page === page ? "text-white bg-button-gradient bggradient" : "text-textcolor hover:bg-gray-200"}`}
                onClick={() => goToPage(Number(page))}
            >
                {page}
            </button>
        );
    })}

    <button
        className={`text-textcolor text-sm font-poppins px-3 py-1 rounded-full transition-all duration-200 
        ${current_page === total_pages ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"}`}
        onClick={() => goToPage(current_page + 1)}
        disabled={current_page === total_pages}
    >
        Next
    </button>
</div>

        </div>
    );
};

export default PaginationComponents;
