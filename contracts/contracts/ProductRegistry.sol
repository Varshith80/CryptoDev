// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";

/**
 * @title ProductRegistry
 * @dev Stores product information with IPFS metadata
 * UUPS upgradeable contract for Polygon testnet
 */
contract ProductRegistry is UUPSUpgradeable, OwnableUpgradeable, PausableUpgradeable {
    // Product structure
    struct Product {
        bytes32 productID;
        address manufacturerAddress;
        string metadataCID; // IPFS CID
        uint256 createdAt;
        bool isActive;
    }

    // Mapping from productID to Product
    mapping(bytes32 => Product) public products;

    // Mapping from manufacturer to their products
    mapping(address => bytes32[]) public manufacturerProducts;

    // Events
    event ProductRegistered(
        bytes32 indexed productID,
        address indexed manufacturerAddress,
        string metadataCID,
        uint256 timestamp
    );

    event ProductUpdated(
        bytes32 indexed productID,
        string newMetadataCID,
        uint256 timestamp
    );

    event ProductDeactivated(
        bytes32 indexed productID,
        uint256 timestamp
    );

    // Custom errors
    error ProductAlreadyExists(bytes32 productID);
    error ProductNotFound(bytes32 productID);
    error UnauthorizedManufacturer();
    error InvalidMetadataCID();

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize() public initializer {
        __UUPSUpgradeable_init();
        __Ownable_init(msg.sender);
        __Pausable_init();
    }

    /**
     * @dev Register a new product
     * @param productID Unique product identifier
     * @param metadataCID IPFS CID containing product metadata
     */
    function registerProduct(
        bytes32 productID,
        string memory metadataCID
    ) public whenNotPaused {
        if (products[productID].createdAt != 0) {
            revert ProductAlreadyExists(productID);
        }

        if (bytes(metadataCID).length == 0) {
            revert InvalidMetadataCID();
        }

        Product memory newProduct = Product({
            productID: productID,
            manufacturerAddress: msg.sender,
            metadataCID: metadataCID,
            createdAt: block.timestamp,
            isActive: true
        });

        products[productID] = newProduct;
        manufacturerProducts[msg.sender].push(productID);

        emit ProductRegistered(
            productID,
            msg.sender,
            metadataCID,
            block.timestamp
        );
    }

    /**
     * @dev Get product details
     * @param productID Product identifier
     * @return Product struct
     */
    function getProduct(bytes32 productID) public view returns (Product memory) {
        if (products[productID].createdAt == 0) {
            revert ProductNotFound(productID);
        }
        return products[productID];
    }

    /**
     * @dev Update product metadata
     * @param productID Product identifier
     * @param newMetadataCID New IPFS CID
     */
    function updateProductMetadata(
        bytes32 productID,
        string memory newMetadataCID
    ) public whenNotPaused {
        if (products[productID].createdAt == 0) {
            revert ProductNotFound(productID);
        }

        if (products[productID].manufacturerAddress != msg.sender) {
            revert UnauthorizedManufacturer();
        }

        if (bytes(newMetadataCID).length == 0) {
            revert InvalidMetadataCID();
        }

        products[productID].metadataCID = newMetadataCID;

        emit ProductUpdated(productID, newMetadataCID, block.timestamp);
    }

    /**
     * @dev Deactivate a product
     * @param productID Product identifier
     */
    function deactivateProduct(bytes32 productID) public whenNotPaused {
        if (products[productID].createdAt == 0) {
            revert ProductNotFound(productID);
        }

        if (products[productID].manufacturerAddress != msg.sender) {
            revert UnauthorizedManufacturer();
        }

        products[productID].isActive = false;

        emit ProductDeactivated(productID, block.timestamp);
    }

    /**
     * @dev Get all products for a manufacturer
     * @param manufacturer Manufacturer address
     * @return Array of product IDs
     */
    function getManufacturerProducts(address manufacturer) public view returns (bytes32[] memory) {
        return manufacturerProducts[manufacturer];
    }

    /**
     * @dev Check if product exists and is active
     * @param productID Product identifier
     * @return bool
     */
    function isProductActive(bytes32 productID) public view returns (bool) {
        return products[productID].createdAt != 0 && products[productID].isActive;
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }
}

