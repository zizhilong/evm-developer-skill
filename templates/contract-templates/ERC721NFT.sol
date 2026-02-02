// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title MyNFT
 * @notice ERC721 NFT collection with enumerable and URI storage features
 * @dev Extends OpenZeppelin's ERC721 implementation
 */
contract MyNFT is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable {
    using Strings for uint256;

    /// @notice Maximum number of NFTs that can be minted
    uint256 public constant MAX_SUPPLY = 10000;

    /// @notice Base URI for token metadata
    string private _baseTokenURI;

    /// @notice Current token ID counter
    uint256 private _tokenIdCounter;

    /// @notice Emitted when a new NFT is minted
    /// @param to Address receiving the NFT
    /// @param tokenId ID of the minted NFT
    event NFTMinted(address indexed to, uint256 indexed tokenId);

    /// @notice Error thrown when max supply is reached
    error MaxSupplyReached();

    /// @notice Error thrown when invalid token ID is provided
    error InvalidTokenId();

    /**
     * @notice Constructor to initialize the NFT collection
     * @param name Collection name
     * @param symbol Collection symbol
     * @param baseTokenURI Base URI for metadata
     * @param initialOwner Address of the initial owner
     */
    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI,
        address initialOwner
    ) ERC721(name, symbol) Ownable(initialOwner) {
        _baseTokenURI = baseTokenURI;
        _tokenIdCounter = 1; // Start from 1
    }

    /**
     * @notice Mint a new NFT
     * @dev Only owner can mint
     * @param to Address to receive the NFT
     * @return tokenId The ID of the minted NFT
     */
    function mint(address to) external onlyOwner returns (uint256) {
        if (_tokenIdCounter > MAX_SUPPLY) {
            revert MaxSupplyReached();
        }

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);
        
        emit NFTMinted(to, tokenId);
        
        return tokenId;
    }

    /**
     * @notice Mint multiple NFTs in one transaction
     * @dev Only owner can mint
     * @param to Address to receive the NFTs
     * @param quantity Number of NFTs to mint
     */
    function mintBatch(address to, uint256 quantity) external onlyOwner {
        if (_tokenIdCounter + quantity - 1 > MAX_SUPPLY) {
            revert MaxSupplyReached();
        }

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;
            _safeMint(to, tokenId);
            emit NFTMinted(to, tokenId);
        }
    }

    /**
     * @notice Set the base URI for token metadata
     * @dev Only owner can set base URI
     * @param baseTokenURI New base URI
     */
    function setBaseURI(string memory baseTokenURI) external onlyOwner {
        _baseTokenURI = baseTokenURI;
    }

    /**
     * @notice Get the base URI for token metadata
     * @return Base URI string
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @notice Get the token URI for a specific token
     * @param tokenId Token ID
     * @return Token URI string
     */
    function tokenURI(uint256 tokenId)
        public
        view
        virtual
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    /**
     * @notice Check if contract supports a specific interface
     * @param interfaceId Interface identifier
     * @return bool True if interface is supported
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @notice Hook called before any token transfer
     * @dev Combines enumerable logic with standard transfer
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal virtual override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    /**
     * @notice Hook called to increase balance
     * @dev Required for enumerable extension
     */
    function _increaseBalance(address account, uint128 value)
        internal
        virtual
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }
}
