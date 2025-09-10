import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import  experiences  from "../components/Form/Experience/reducers.jsx"
import { titlesReducer } from '../components/Form/Experience/reducers.jsx';
import  educations  from "../components/Form/Education/reducers.jsx";
import  awards  from "../components/Form/Awards/reducers.jsx";
import  interests  from "../components/Form/Interests/reducers.jsx";
import  skills  from "../components/Form/Skills/reducers.jsx";
import projects from '../components/Form/Projects/reducer.jsx';

const allreducers = {
    experiences:experiences,
    educations:educations,
    awards:awards,
    interests:interests,
    skills:skills,
    projects: projects,
    title : titlesReducer
};

const rootReducer = combineReducers(allreducers);

const store=configureStore({reducer: rootReducer});

export default store;