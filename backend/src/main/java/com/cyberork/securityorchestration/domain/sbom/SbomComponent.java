package com.cyberork.securityorchestration.domain.sbom;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "sbom_components")
public class SbomComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sbom_document_id")
    private SbomDocument sbomDocument;

    @Column(nullable = false)
    private String name;

    @Column
    private String version;

    @Column
    private String type;

    @Column
    private String purl;

    @Column
    private String licenses;

    public void setSbomDocument(SbomDocument sbomDocument) {
        this.sbomDocument = sbomDocument;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setPurl(String purl) {
        this.purl = purl;
    }

    public void setLicenses(String licenses) {
        this.licenses = licenses;
    }
}
