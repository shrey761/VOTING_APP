let contract;
let signer;
console.log("APP JS LOADED ✅");
const contractAddress = "0x6F2ec21a20eabf79F611524e81bbE9697E50b639";
const abi =[
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_candidateId",
				"type": "uint256"
			}
		],
		"name": "vote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidates",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "voteCount",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "candidatesCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "hasVoted",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
]
async function connectWallet() {
    try {
        if (!window.ethereum) {
            alert("Install MetaMask");
            return;
        }

        // ✅ FORCE SWITCH TO SEPOLIA
        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: "0xaa36a7" }] // Sepolia chainId
            });
        } catch (switchError) {
            // If Sepolia is not added
            if (switchError.code === 4902) {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [{
                        chainId: "0xaa36a7",
                        chainName: "Sepolia Test Network",
                        rpcUrls: ["https://rpc.sepolia.org"],
                        nativeCurrency: {
                            name: "SepoliaETH",
                            symbol: "ETH",
                            decimals: 18
                        },
                        blockExplorerUrls: ["https://sepolia.etherscan.io"]
                    }]
                });
            } else {
                throw switchError;
            }
        }

        // 👉 YOUR ORIGINAL CODE (UNCHANGED)
        const accounts = await window.ethereum.request({
            method: "eth_requestAccounts"
        });

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();

        contract = new ethers.Contract(contractAddress, abi, signer);

        document.getElementById("wallet").innerText =
            "Connected: " + accounts[0];

        document.getElementById("status").innerText = "Connected ✅";

        loadVotes();
        checkIfVoted(accounts[0]);

    } catch (err) {
        console.error(err);
    }
}

// ✅ VOTE FUNCTION
async function vote(id) {
    try {
        const tx = await contract.vote(id);
        await tx.wait();

        document.getElementById("status").innerText = "Vote successful ✅";

        loadVotes();
        disableVoting();

    } catch (err) {
        document.getElementById("status").innerText =
            err.reason || err.message;
    }
}


// ✅ YOUR EXISTING CODE (KEEP AS IS)
async function loadVotes() {
    try {
        const alice = await contract.candidates(1);
        const bob = await contract.candidates(2);

        let aVotes = parseInt(alice.voteCount);
        let bVotes = parseInt(bob.voteCount);

        document.getElementById("aliceVotes").innerText = "Votes: " + aVotes;
        document.getElementById("bobVotes").innerText = "Votes: " + bVotes;

        updateGraph(aVotes, bVotes);
        showWinner(aVotes, bVotes);

    } catch (err) {
        console.error(err);
    }
}

function updateGraph(a, b) {
    let total = a + b || 1;

    document.getElementById("aliceBar").style.width =
        (a / total * 100) + "%";

    document.getElementById("bobBar").style.width =
        (b / total * 100) + "%";
}

function showWinner(a, b) {
    if (a > b) {
        document.getElementById("winner").innerText = "🏆 Alice is leading";
    } else if (b > a) {
        document.getElementById("winner").innerText = "🏆 Bob is leading";
    } else {
        document.getElementById("winner").innerText = "It's a tie!";
    }
}

async function checkIfVoted(address) {
    try {
        const voted = await contract.hasVoted(address);
        if (voted) {
            disableVoting();
            document.getElementById("status").innerText =
                "You already voted ❌";
        }
    } catch (err) {
        console.error(err);
    }
}

function disableVoting() {
    document.getElementById("voteAlice").disabled = true;
    document.getElementById("voteBob").disabled = true;
}


// ✅ GLOBAL EXPORT (LAST LINE)
window.connectWallet = connectWallet;
window.vote = vote;