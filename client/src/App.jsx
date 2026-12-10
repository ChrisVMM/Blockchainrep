import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import About from './pages/About';
import Profile from './pages/Profile';
import Header from './components/Header';
import PrivateRoute from './components/PrivateRoute';
import CreateListing from './pages/CreateListing';
import UpdateListing from './pages/UpdateListing';
import Listing from './pages/Listing';
import Search from './pages/Search';
import Wallet from './pages/Wallet';
import Documents from './pages/Documents';
import ContractPage from './pages/ContractPage';
import Explorer from './pages/Explorer';
import MyContracts from './pages/MyContracts';



export default function App() {
  return (
    <BrowserRouter>
    
      <Header />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/sign-in' element={<SignIn />} />
        <Route path='/sign-up' element={<SignUp />} />
        <Route path='/about' element={<About />} />
        <Route path='/documents' element={<Documents />} />
        <Route path='/contractpage' element={<ContractPage />} />
        <Route path='/search' element={<Search />} />
        <Route path='/explorer' element={<Explorer />} />
        <Route path='/mis-contratos' element={<MyContracts />} />
        <Route path='/listing/:listingId' element={<Listing />}
        
         />

        <Route element={<PrivateRoute />}>
          <Route path='/profile' element={<Profile />} />
          <Route path='/wallet' element={<Wallet />} />
          <Route path='/create-listing' element={<CreateListing />} />
          <Route path='/update-listing/:listingId' element={<UpdateListing />}        />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
