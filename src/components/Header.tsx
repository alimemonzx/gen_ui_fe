const Header = () => {
  return (
    <header
      className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg"
      role="banner"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-white">
                <span className="sr-only">GenChart AI - </span>
                Intelligent Data Visualization
              </h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-indigo-100" aria-label="Technology">
              Powered by Ali Wahab
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
