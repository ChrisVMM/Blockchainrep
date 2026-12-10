import React from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('searchTerm', searchTerm);
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl);
    }
  }, []);


  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur text-white shadow-md">
      <div className="flex justify-between items-center max-w-6xl mx-auto p-3">
        <Link to="/">
          <h1 className="font-bold text-lg sm:text-2xl">
            <span className="bg-gradient-to-r from-indigo-400 to-sky-300 bg-clip-text text-transparent">Blockchain</span>
            <span className="text-white">Estate</span>
          </h1>
        </Link>
        <form onSubmit={handleSubmit} className="bg-slate-800 px-3 py-2 rounded-full flex items-center ring-1 ring-slate-700 focus-within:ring-indigo-500">
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent focus:outline-none w-24 sm:w-64 text-gray-300 placeholder-gray-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">
            <FaSearch className="text-gray-400" />
          </button>
        </form>
        <ul className="flex items-center gap-4 text-sm">
          <li>
            <Link to="/" className="text-slate-300 hover:text-white">
              Home
            </Link>
          </li>
          <li>
            <Link to="/about" className="text-slate-300 hover:text-white">
              About
            </Link>

          </li>

          <li className="hidden sm:inline">
            <Link to="/contractpage" className="rounded-full bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-500">
              Contratos
            </Link>
          </li>
          <li className="hidden sm:inline">
          <Link to="/documents" className="text-slate-300 hover:text-white">
              Documents
            </Link>
          </li>
          <li>
            <Link to="/profile" className="text-slate-300 hover:text-white">
              {currentUser ? (
                <img
                  className="rounded-full h-7 w-7 object-cover"
                  src={currentUser.avatar}
                  alt="profile"
                />
              ) : (
                'Sign in'
              )}
            </Link>
          </li>

        </ul>
      </div>
    </header>
  );
}
