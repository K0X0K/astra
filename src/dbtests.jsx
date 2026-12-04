import './home.css'
// NOTE
// This is just for testing and the logic will later be moved into other webpages
function App() {
  return (
    <>
    <body>
        <header>
            <h1>DB interacting tests</h1>
        </header>
        <main>
            <h2>Search For Something!</h2>

                <label for="searchFor">Search ?</label>
                <input type="search" id="searchFor" />
                <button id="userSearch">Search!</button>

                <div id="found">
                    <h3 id="foundOrder"></h3>
                    <h4 id="foundItems"></h4>
                    <p id="foundExtra"></p>
                </div>

        </main>
    </body>
    </>
  )
}

export default App   