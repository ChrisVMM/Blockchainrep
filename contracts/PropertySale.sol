// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title PropertySale - contrato de compraventa con depósito en garantía (escrow)
/// @notice Un contrato por inmueble: el comprador deposita, ambas partes confirman y se liberan los fondos.
contract PropertySale {
    enum State { Created, Funded, Completed, Cancelled }

    address public immutable seller;
    address public immutable buyer;
    uint256 public immutable price;
    string public listingId;
    string public propertyTitle;
    string public propertyAddress;
    State public state;
    bool public buyerApproved;
    bool public sellerApproved;

    event Funded(address indexed buyer, uint256 amount);
    event Approved(address indexed party);
    event Completed(address indexed seller, address indexed buyer, uint256 amount);
    event Cancelled(address indexed by);

    error NotParty();
    error BadState();
    error WrongAmount();

    modifier onlyParty() {
        if (msg.sender != buyer && msg.sender != seller) revert NotParty();
        _;
    }

    constructor(
        address _buyer,
        uint256 _price,
        string memory _listingId,
        string memory _title,
        string memory _addr
    ) {
        require(_buyer != address(0) && _price > 0, "datos invalidos");
        seller = msg.sender;
        buyer = _buyer;
        price = _price;
        listingId = _listingId;
        propertyTitle = _title;
        propertyAddress = _addr;
    }

    /// El comprador deposita exactamente el precio.
    function deposit() external payable {
        if (msg.sender != buyer) revert NotParty();
        if (state != State.Created) revert BadState();
        if (msg.value != price) revert WrongAmount();
        state = State.Funded;
        emit Funded(msg.sender, msg.value);
    }

    /// Cada parte confirma; con ambas confirmaciones se paga al vendedor.
    function approve() external onlyParty {
        if (state != State.Funded) revert BadState();
        if (msg.sender == buyer) buyerApproved = true;
        else sellerApproved = true;
        emit Approved(msg.sender);
        if (buyerApproved && sellerApproved) {
            state = State.Completed;
            emit Completed(seller, buyer, price);
            (bool ok, ) = payable(seller).call{value: price}("");
            require(ok, "pago fallido");
        }
    }

    /// Cancelar antes de completar; si había depósito se devuelve al comprador.
    function cancel() external onlyParty {
        if (state == State.Completed || state == State.Cancelled) revert BadState();
        bool refund = state == State.Funded;
        state = State.Cancelled;
        emit Cancelled(msg.sender);
        if (refund) {
            (bool ok, ) = payable(buyer).call{value: price}("");
            require(ok, "reembolso fallido");
        }
    }
}
