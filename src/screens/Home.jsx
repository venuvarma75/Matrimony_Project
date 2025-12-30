import { View, Text } from 'react-native';
import React from "react";
import { useNavigate } from "react-router-dom";
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PsychologyIcon from "@mui/icons-material/Psychology";
import '../styleSheets/homePage.css';
import FAQ from "../components/FAQ";

const Home = () => {
    const navigate = useNavigate();

    return (
        <View style="homePage">

            <View style="homeBanner container">  
                <View style="bannerText">
                    <img src="/saathjanam_logo.png" alt="saathjanam_logo" height={'200px'} />
                    <h1>SaathJanam</h1>
                    <h4>Bond for Seven Lifetimes...</h4>
                </View>

                <View style="bannerImage">
                    <img src="banner2.png" alt="homeBanner" />
                </View>
            </View>

            <View style="container mt-5 mb-5 py-4 w-75">
                <h2 style="cardHeader">The Matrimony Experience</h2>

                <View style="row mt-4">
                    <View style="col-sm-4 mb-3 mb-sm-0">
                        <View style="card homeCard">
                            <View style="card-body">
                                <CurrencyExchangeIcon sx={{ fontSize: 70, color: 'green', mb: 1, }} />
                                <h6 style="card-title" style={{ fontWeight: 'bold' }}>30 Day Money Back Guarantee</h6>
                                <p style="card-text opacity-75">Get matched with someone special within 30 days, or we’ll refund your money—guaranteed!</p>
                            </View>
                        </View>
                    </View>
                    <View style="col-sm-4">
                        <View style="card homeCard">
                            <View style="card-body">
                                <TaskAltIcon sx={{ fontSize: 70, color: 'blue', mb: 1, }} />
                                <h6 style="card-title" style={{ fontWeight: 'bold' }}>Blue Tick to find your Green Flag</h6>
                                <p style="card-text opacity-75">Did you know our blue-tick profiles get 40% more connection requests than others?.</p>
                            </View>
                        </View>
                    </View>
                    <View style="col-sm-4">
                        <View style="card homeCard">
                            <View style="card-body">
                                <PsychologyIcon sx={{ fontSize: 70, color: '#00eaffff', mb: 1, }} />
                                <h6 style="card-title" style={{ fontWeight: 'bold' }}>Matchmaking Powered by AI</h6>
                                <p style="card-text opacity-75">Cutting-edge technology with two decades of matchmaking expertise to help you find "the one".</p>
                            </View>
                        </View>
                    </View>
                </View>
            </View>

            <View>
                <FAQ />
            </View>
        </View>
    );
};

export default Home;