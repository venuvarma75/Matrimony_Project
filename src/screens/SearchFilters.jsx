import { View, Text } from 'react-native';
import React from "react";
import { useDispatch } from "react-redux";
import { setSearchFilterText } from "../redux/slices/searchFilterSlice";

const SearchFilters = () => {

    const dispatch = useDispatch();

    const handleSearch = (e) => {
        dispatch(setSearchFilterText(e.target.value));
        // console.log("Search filter text:", e.target.value);
    };

    return (
        <View style="d-flex align-items-center h-100">
            <input type="search" style="searchfilter" placeholder="Enter your filters..."  onChange={handleSearch}/>  
        </View>
    );
};

export default SearchFilters;  