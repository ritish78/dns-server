//For reference, I am using the official docs.
//Headers section: https://datatracker.ietf.org/doc/html/rfc1035#section-4.1.1

export enum QueryResponse {
  QUERY = 0,
  RESPONSE = 1,
}

export enum OpCode {
  STANDARD_QUERY = 0,
  INVERSE_QUERY = 1,
  STATUS = 2,
  //3-15
}

export enum ResponseCode {
  NO_ERROR = 0,
  FORMAT_ERROR = 1,
  SERVER_FAILURE = 2,
  NAME_ERROR = 3,
  NOT_IMPLEMENTED = 4,
  REFUSED = 5,
  //6-15
}

export interface TDNSHeader {
  id: number;
  qr: QueryResponse;
  opcode: OpCode;
  aa: number;
  tc: number;
  rd: number;
  ra: number;
  z: number;
  rcode: ResponseCode;
  qdcount: number;
  ancount: number;
  nscount: number;
  arcount: number;
}

class DNSHeader {
  static encode(values: TDNSHeader) {
    const header = Buffer.alloc(12);

    const flags =
      values.qr | values.opcode | values.aa | values.tc | values.rd | values.ra | values.z | values.rcode;

    header.writeInt16BE(values.id, 0);
    header.writeInt16BE(flags, 2);
    header.writeInt16BE(values.qdcount, 4);
    header.writeInt16BE(values.ancount, 6);
    header.writeInt16BE(values.nscount, 8);
    header.writeInt16BE(values.arcount, 10);

    return header;
  }
}

export default DNSHeader;
