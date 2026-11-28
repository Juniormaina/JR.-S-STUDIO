// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AttestationRegistry
/// @notice Anchors fingerprints (hashes) of off-chain records so anyone can later prove a record
///         existed and was not changed. Store only hashes here, never personal data.
/// @dev Two ways to record data:
///      1. `attest` a single record hash.
///      2. `anchorRoot` the Merkle root of a whole batch (for example one day of collections),
///         then prove any single record against it with `verifyProof`.
contract AttestationRegistry {
    struct Entry {
        address by;
        uint64 timestamp;
        string uri; // optional pointer to the off-chain record, e.g. an https or ipfs link
    }

    address public owner;
    mapping(address => bool) public operators;
    mapping(bytes32 => Entry) private records;
    mapping(bytes32 => Entry) private roots;

    event Attested(bytes32 indexed hash, address indexed by, string uri);
    event RootAnchored(bytes32 indexed root, address indexed by, string uri);
    event OperatorSet(address indexed operator, bool allowed);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    error NotOwner();
    error NotOperator();
    error EmptyHash();
    error AlreadyRecorded();
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyOperator() {
        if (!operators[msg.sender]) revert NotOperator();
        _;
    }

    constructor() {
        owner = msg.sender;
        operators[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit OperatorSet(msg.sender, true);
    }

    function setOperator(address operator, bool allowed) external onlyOwner {
        if (operator == address(0)) revert ZeroAddress();
        operators[operator] = allowed;
        emit OperatorSet(operator, allowed);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function attest(bytes32 hash, string calldata uri) external onlyOperator {
        if (hash == bytes32(0)) revert EmptyHash();
        if (records[hash].timestamp != 0) revert AlreadyRecorded();
        records[hash] = Entry(msg.sender, uint64(block.timestamp), uri);
        emit Attested(hash, msg.sender, uri);
    }

    function anchorRoot(bytes32 root, string calldata uri) external onlyOperator {
        if (root == bytes32(0)) revert EmptyHash();
        if (roots[root].timestamp != 0) revert AlreadyRecorded();
        roots[root] = Entry(msg.sender, uint64(block.timestamp), uri);
        emit RootAnchored(root, msg.sender, uri);
    }

    /// @return exists whether the hash was attested, plus who recorded it, when, and the uri.
    function getAttestation(bytes32 hash)
        external
        view
        returns (bool exists, address by, uint64 timestamp, string memory uri)
    {
        Entry storage e = records[hash];
        return (e.timestamp != 0, e.by, e.timestamp, e.uri);
    }

    function getRoot(bytes32 root)
        external
        view
        returns (bool exists, address by, uint64 timestamp, string memory uri)
    {
        Entry storage e = roots[root];
        return (e.timestamp != 0, e.by, e.timestamp, e.uri);
    }

    /// @notice Checks that `leaf` is part of an anchored batch. Pairs are hashed in sorted order,
    ///         the same convention used by common Merkle tree libraries.
    function verifyProof(bytes32 root, bytes32 leaf, bytes32[] calldata proof) external view returns (bool) {
        if (roots[root].timestamp == 0) return false;
        bytes32 computed = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 p = proof[i];
            computed = computed < p ? keccak256(abi.encodePacked(computed, p)) : keccak256(abi.encodePacked(p, computed));
        }
        return computed == root;
    }
}
